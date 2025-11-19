import { User } from "../../pages/auth/types/User";
import { TokenManager } from "./tokenManager";

// Interface definitions
export interface LoginCredentials {
    email: string;
    password: string;
}

export interface LoginResponse {
    auth_token: string;
    refresh_token: string;
    user: User;
    message?: string;
}

export interface RefreshTokenResponse {
    auth_token: string;
    refresh_token?: string;
    message?: string;
}

export interface ApiErrorResponse {
    message: string;
    errors?: Record<string, string[]>;
    status?: number;
}

export class AuthError extends Error {
    public response?: {
        status: number;
        data: Record<string, unknown>;
    };

    constructor(message: string, response?: { status: number; data: Record<string, unknown> }) {
        super(message);
        this.name = "AuthError";
        this.response = response;
    }
}

export class AuthService {
    private static readonly ENDPOINTS = {
        LOGIN: "/auth/login",
        LOGOUT: "/auth/logout",
        REFRESH: "/auth/refresh-token",
        ME: "/auth/me",
        CHANGE_PASSWORD: "/auth/change-password",
    } as const;

    private static getBaseURL(): string {
        const baseUrl = import.meta.env.VITE_APP_RBAC_USER_API_BASE_URL;
        if (!baseUrl) {
            throw new Error("VITE_APP_RBAC_USER_API_BASE_URL is not defined in environment variables");
        }
        return `${baseUrl}/v1`;
    }

    static isTokenExpiredError(error: unknown): boolean {
        if (!error) return false;

        // Type guard for error with response property
        const hasResponse = (
            err: unknown
        ): err is {
            response?: { status?: number; data?: { message?: string } };
        } => {
            return typeof err === "object" && err !== null && "response" in err;
        };

        // Type guard for error with message property
        const hasMessage = (err: unknown): err is { message?: string } => {
            return typeof err === "object" && err !== null && "message" in err;
        };

        // Check status code
        if (hasResponse(error) && error.response?.status === 401) return true;

        // Check message
        let message = "";
        if (hasResponse(error)) {
            message = error.response?.data?.message || "";
        } else if (hasMessage(error)) {
            message = error.message || "";
        }

        const lowerMessage = message.toLowerCase();

        return (
            lowerMessage.includes("token expired") ||
            lowerMessage.includes("expired token") ||
            lowerMessage.includes("jwt expired") ||
            lowerMessage.includes("token has expired") ||
            lowerMessage.includes("unauthorized")
        );
    }

    private static async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
        const url = `${this.getBaseURL()}${endpoint}`;

        // Get current auth token
        const authToken = TokenManager.getAuthToken();

        // Add headers
        const headers: Record<string, string> = {
            "Content-Type": "application/json",
            ...(options.headers as Record<string, string>),
        };

        // Add auth token if available
        if (authToken) {
            headers["Authorization"] = `Bearer ${authToken}`;
        }

        const config: RequestInit = {
            ...options,
            headers: headers as HeadersInit,
        };

        try {
            const response = await fetch(url, config);

            // Handle non-OK responses
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));

                // Check if token expired
                if (response.status === 401 || this.isTokenExpiredError(errorData)) {
                    // Try to refresh token
                    const refreshed = await this.refreshTokenSilently();

                    if (refreshed) {
                        // Retry request with new token
                        const newAuthToken = TokenManager.getAuthToken();
                        const retryHeaders = {
                            ...headers,
                            Authorization: `Bearer ${newAuthToken}`,
                        };

                        const retryResponse = await fetch(url, {
                            ...config,
                            headers: retryHeaders as HeadersInit,
                        });

                        if (retryResponse.ok) {
                            return retryResponse.json();
                        }
                    }

                    // If refresh failed or retry failed, force logout
                    this.forceLogout();
                    throw new Error("Authentication failed. Please login again.");
                }

                // Other errors
                throw new AuthError(errorData.message || `HTTP ${response.status}`, {
                    status: response.status,
                    data: errorData,
                });
            }

            return response.json();
        } catch (error) {
            console.error("API Request failed:", error);
            throw error;
        }
    }

    static async login(credentials: LoginCredentials): Promise<LoginResponse> {
        try {
            const response = await fetch(`${this.getBaseURL()}${this.ENDPOINTS.LOGIN}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(credentials),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new AuthError(errorData.message || "Login failed", {
                    status: response.status,
                    data: errorData,
                });
            }

            const data: LoginResponse = await response.json();

            // Store tokens
            if (data.auth_token && data.refresh_token) {
                TokenManager.setTokens(data.auth_token, data.refresh_token);
            }

            return data;
        } catch (error) {
            console.error("Login failed:", error);
            throw error;
        }
    }

    static async refreshTokenSilently(): Promise<boolean> {
        try {
            const refreshToken = TokenManager.getRefreshToken();
            if (!refreshToken) {
                console.warn("No refresh token available");
                return false;
            }

            const response = await fetch(`${this.getBaseURL()}${this.ENDPOINTS.REFRESH}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ refresh_token: refreshToken }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error("Token refresh failed:", errorData);
                return false;
            }

            const data: RefreshTokenResponse = await response.json();

            // Update auth token
            if (data.auth_token) {
                TokenManager.setAuthToken(data.auth_token);

                // Update refresh token if provided
                if (data.refresh_token) {
                    TokenManager.setRefreshToken(data.refresh_token);
                }

                return true;
            }

            return false;
        } catch (error) {
            console.error("Token refresh error:", error);
            return false;
        }
    }

    static async getCurrentUser(): Promise<User> {
        return this.makeRequest(this.ENDPOINTS.ME);
    }

    static async changePassword(data: { current_password: string; password: string; password_confirmation: string }): Promise<{ message: string }> {
        return this.makeRequest(this.ENDPOINTS.CHANGE_PASSWORD, {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    static async logout(): Promise<void> {
        try {
            // Try to call logout endpoint
            await this.makeRequest(this.ENDPOINTS.LOGOUT, { method: "POST" });
        } catch (error) {
            console.warn("Logout request failed:", error);
        } finally {
            // Always clear tokens
            TokenManager.clearAllTokens();
        }
    }

    static forceLogout(): void {
        TokenManager.clearAllTokens();

        // Redirect to login page
        window.location.href = "/login";
    }

    static isAuthenticated(): boolean {
        return TokenManager.hasValidAuth();
    }

    static getAuthToken(): string | null {
        return TokenManager.getAuthToken();
    }

    static async initialize(): Promise<boolean> {
        try {
            const authToken = TokenManager.getAuthToken();
            const refreshToken = TokenManager.getRefreshToken();

            // No tokens at all
            if (!refreshToken) {
                return false;
            }

            // No auth token, try to refresh
            if (!authToken) {
                return await this.refreshTokenSilently();
            }

            // Auth token expired, try to refresh
            if (TokenManager.isAuthTokenExpired()) {
                return await this.refreshTokenSilently();
            }

            // All good
            return true;
        } catch (error) {
            console.error("Auth initialization failed:", error);
            return false;
        }
    }
}

export default AuthService;
