/**
 * HTTP Client with Automatic Token Refresh
 * Wraps fetch API dengan automatic token management
 */

import { AuthService } from "../auth/authService";
import { TokenManager } from "../auth/tokenManager";

export interface HttpClientConfig {
    baseURL?: string;
    timeout?: number;
    retryAttempts?: number;
    retryDelay?: number;
}

export interface HttpResponse<T = unknown> {
    data: T;
    status: number;
    statusText: string;
    headers: Headers;
}

export class HttpClientError extends Error {
    public response?: {
        status: number;
        statusText: string;
        data: unknown;
    };

    public config?: RequestInit;

    constructor(message: string, response?: { status: number; statusText: string; data: unknown }, config?: RequestInit) {
        super(message);
        this.name = "HttpClientError";
        this.response = response;
        this.config = config;
    }
}

/**
 * HTTP Client Class
 */
export class HttpClient {
    private baseURL: string;
    private timeout: number;
    private retryAttempts: number;
    private retryDelay: number;

    constructor(config: HttpClientConfig = {}) {
        this.baseURL = config.baseURL || "";
        this.timeout = config.timeout || 30000; // 30 seconds
        this.retryAttempts = config.retryAttempts || 1;
        this.retryDelay = config.retryDelay || 1000;
    }

    /**
     * Create full URL
     */
    private createURL(endpoint: string): string {
        if (endpoint.startsWith("http")) {
            return endpoint;
        }

        const base = this.baseURL.endsWith("/") ? this.baseURL.slice(0, -1) : this.baseURL;
        const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

        return `${base}${path}`;
    }

    /**
     * Create headers with auth token
     */
    private createHeaders(customHeaders: Record<string, string> = {}, skipContentType: boolean = false): Record<string, string> {
        const headers: Record<string, string> = skipContentType
            ? { ...customHeaders }
            : {
                  "Content-Type": "application/json",
                  ...customHeaders,
              };

        // Add auth token if available
        const authToken = TokenManager.getAuthToken();
        if (authToken) {
            headers["Authorization"] = `Bearer ${authToken}`;
        }

        return headers;
    }

    /**
     * Handle timeout
     */
    private createTimeoutController(): {
        signal: AbortSignal;
        cleanup: () => void;
    } {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        return {
            signal: controller.signal,
            cleanup: () => clearTimeout(timeoutId),
        };
    }

    /**
     * Handle retry with delay
     */
    private async delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Make HTTP request with automatic token refresh
     */
    private async makeRequest<T>(endpoint: string, options: RequestInit = {}, attempt: number = 0): Promise<HttpResponse<T>> {
        const url = this.createURL(endpoint);
        const { signal, cleanup } = this.createTimeoutController();

        // Create headers
        const skipContentType = options.body instanceof FormData;
        const headers = this.createHeaders(options.headers as Record<string, string>, skipContentType);

        const config: RequestInit = {
            ...options,
            headers: headers as HeadersInit,
            signal,
        };

        try {
            const response = await fetch(url, config);
            cleanup();

            // Handle successful response
            if (response.ok) {
                const data = await this.parseResponse<T>(response);

                return {
                    data,
                    status: response.status,
                    statusText: response.statusText,
                    headers: response.headers,
                };
            }

            // Handle error response
            const errorData = await this.parseResponse(response);

            // Check if token expired
            if (response.status === 401 || AuthService.isTokenExpiredError(errorData)) {
                // Try to refresh token
                const refreshed = await AuthService.refreshTokenSilently();

                if (refreshed && attempt === 0) {
                    // Retry request with new token (only once)
                    return this.makeRequest<T>(endpoint, options, attempt + 1);
                }

                // If refresh failed or this is already a retry
                TokenManager.clearAllTokens();
                window.location.href = "/login";
                throw new HttpClientError(
                    "Authentication failed. Please login again.",
                    {
                        status: response.status,
                        statusText: response.statusText,
                        data: errorData,
                    },
                    config
                );
            }

            // Handle 429 Too Many Requests with exponential backoff
            if (response.status === 429 && attempt < this.retryAttempts) {
                const retryAfter = response.headers.get("Retry-After");
                const delay = retryAfter ? parseInt(retryAfter) * 1000 : Math.pow(2, attempt) * 1000; // Exponential backoff

                await this.delay(delay);
                return this.makeRequest<T>(endpoint, options, attempt + 1);
            }

            // Other HTTP errors
            const messageData = (errorData as Record<string, unknown>)?.message;
            const message = typeof messageData === "string" ? messageData : `HTTP ${response.status}: ${response.statusText}`;
            throw new HttpClientError(
                message,
                {
                    status: response.status,
                    statusText: response.statusText,
                    data: errorData,
                },
                config
            );
        } catch (error) {
            cleanup();

            // Handle timeout
            if (error instanceof Error && error.name === "AbortError") {
                throw new HttpClientError(`Request timeout after ${this.timeout}ms`, undefined, config);
            }

            // Handle network errors with retry
            if (error instanceof TypeError && attempt < this.retryAttempts) {
                await this.delay(this.retryDelay);
                return this.makeRequest<T>(endpoint, options, attempt + 1);
            }

            // Re-throw HttpClientError as-is
            if (error instanceof HttpClientError) {
                throw error;
            }

            // Wrap other errors
            throw new HttpClientError(error instanceof Error ? error.message : "Unknown error occurred", undefined, config);
        }
    }

    /**
     * Parse response data
     */
    private async parseResponse<T>(response: Response): Promise<T> {
        const contentType = response.headers.get("content-type");

        if (contentType?.includes("application/json")) {
            return response.json();
        }

        if (contentType?.includes("text/")) {
            return response.text() as T;
        }

        return response.blob() as T;
    }

    /**
     * GET request
     */
    async get<T = unknown>(endpoint: string, headers?: Record<string, string>): Promise<HttpResponse<T>> {
        return this.makeRequest<T>(endpoint, {
            method: "GET",
            headers,
        });
    }

    /**
     * POST request
     */
    async post<T = unknown>(endpoint: string, data?: unknown, headers?: Record<string, string>): Promise<HttpResponse<T>> {
        return this.makeRequest<T>(endpoint, {
            method: "POST",
            headers,
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    /**
     * PUT request
     */
    async put<T = unknown>(endpoint: string, data?: unknown, headers?: Record<string, string>): Promise<HttpResponse<T>> {
        return this.makeRequest<T>(endpoint, {
            method: "PUT",
            headers,
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    /**
     * PATCH request
     */
    async patch<T = unknown>(endpoint: string, data?: unknown, headers?: Record<string, string>): Promise<HttpResponse<T>> {
        return this.makeRequest<T>(endpoint, {
            method: "PATCH",
            headers,
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    /**
     * DELETE request
     */
    async delete<T = unknown>(endpoint: string, headers?: Record<string, string>): Promise<HttpResponse<T>> {
        return this.makeRequest<T>(endpoint, {
            method: "DELETE",
            headers,
        });
    }

    /**
     * Upload file
     */
    async upload<T = unknown>(endpoint: string, formData: FormData, headers?: Record<string, string>): Promise<HttpResponse<T>> {
        // Don't set Content-Type for FormData, let browser set it
        const uploadHeaders = { ...headers };
        delete uploadHeaders["Content-Type"];

        return this.makeRequest<T>(endpoint, {
            method: "POST",
            headers: uploadHeaders,
            body: formData,
        });
    }
}

// Create default instances
export const rbacApiClient = new HttpClient({
    baseURL: import.meta.env.VITE_APP_RBAC_USER_API_BASE_URL,
    timeout: 30000,
    retryAttempts: 2,
    retryDelay: 1000,
});

// Create default instances for multiparts
export const multipartsApiClient = new HttpClient({
    baseURL: import.meta.env.VITE_APP_MULTIPARTS_API_BASE_URL,
    timeout: 30000,
    retryAttempts: 2,
    retryDelay: 1000,
});

export const apiClient = new HttpClient({
    baseURL: import.meta.env.VITE_APP_API_BASE_URL || import.meta.env.VITE_APP_RBAC_USER_API_BASE_URL,
    timeout: 30000,
    retryAttempts: 2,
    retryDelay: 1000,
});

export default HttpClient;
