import { JWTUtils, TokenManager } from "@/lib/auth/tokenManager";
import { User } from "@/pages/auth/types/User";
import { useCallback, useEffect, useRef, useState } from "react";
import { AuthService } from "./authService";

// Types
export type AuthUser = User;

export interface AuthState {
    isAuthenticated: boolean;
    isLoading: boolean;
    user: AuthUser | null;
    error: string | null;
}

export interface UseAuthReturn extends AuthState {
    login: (credentials: { email: string; password: string }) => Promise<void>;
    logout: () => Promise<void>;
    refreshToken: () => Promise<boolean>;
    clearError: () => void;
    initialize: () => Promise<boolean>;
}

export interface UseTokenReturn {
    authToken: string | null;
    refreshToken: string | null;
    isValid: boolean;
    isExpired: boolean;
    timeUntilExpiry: number | null;
    refresh: () => Promise<boolean>;
}

/**
 * useAuth Hook
 * Provides authentication state and methods
 */
export function useAuth(): UseAuthReturn {
    const [state, setState] = useState<AuthState>({
        isAuthenticated: false,
        isLoading: true,
        user: null,
        error: null,
    });

    const initializedRef = useRef(false);

    // Update auth state
    const updateAuthState = useCallback((updates: Partial<AuthState>) => {
        setState(prev => ({ ...prev, ...updates }));
    }, []);

    // Clear error
    const clearError = useCallback(() => {
        updateAuthState({ error: null });
    }, [updateAuthState]);

    // Initialize auth
    const initialize = useCallback(async (): Promise<boolean> => {
        if (initializedRef.current) return state.isAuthenticated;

        try {
            updateAuthState({ isLoading: true, error: null });

            const token = TokenManager.getAuthToken();

            if (!token) {
                updateAuthState({
                    isAuthenticated: false,
                    user: null,
                    isLoading: false,
                    error: null,
                });
                initializedRef.current = true;
                return false;
            }

            // Parse user from token
            try {
                const payload = JWTUtils.decode(token);
                if (payload?.user && typeof payload.user === "object") {
                    const user = payload.user as User;
                    updateAuthState({
                        isAuthenticated: true,
                        user,
                        isLoading: false,
                        error: null,
                    });
                    initializedRef.current = true;
                    return true;
                }
            } catch {
                // Invalid token
            }

            // If we reach here, token is invalid - clear and logout
            TokenManager.clearAllTokens();
            updateAuthState({
                isAuthenticated: false,
                user: null,
                isLoading: false,
                error: null,
            });

            initializedRef.current = true;
            return false;
        } catch (error) {
            updateAuthState({
                isAuthenticated: false,
                user: null,
                isLoading: false,
                error: error instanceof Error ? error.message : "Authentication failed",
            });
            initializedRef.current = true;
            return false;
        }
    }, [state.isAuthenticated, updateAuthState]);

    // Login
    const login = useCallback(
        async (credentials: { email: string; password: string }): Promise<void> => {
            try {
                clearError();
                updateAuthState({ isLoading: true });

                const loginData = {
                    ...credentials,
                    service: "multiparts",
                };

                const response = await fetch(`${import.meta.env.VITE_APP_RBAC_USER_API_BASE_URL}/v1/auth/login`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(loginData),
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(errorData.message || "Login failed");
                }

                // API returns direct object, not wrapped in ApiResponse
                const result = await response.json();

                // Handle both response formats: accessToken/refreshToken and auth_token/refresh_token
                const accessToken = result.accessToken || result.auth_token;
                const refreshToken = result.refreshToken || result.refresh_token;

                if (!accessToken || !refreshToken) {
                    throw new Error("Invalid response format - missing tokens");
                }

                // Store tokens using TokenManager
                TokenManager.setTokens(accessToken, refreshToken);

                // Parse user from JWT token
                try {
                    const payload = JWTUtils.decode(accessToken);
                    if (!payload?.user || typeof payload.user !== "object") {
                        throw new Error("Invalid user data in token");
                    }

                    const user = payload.user as User;
                    updateAuthState({
                        isAuthenticated: true,
                        user,
                        isLoading: false,
                        error: null,
                    });
                } catch {
                    // If parsing fails, clear tokens and throw error
                    TokenManager.clearAllTokens();
                    throw new Error("Invalid token received from server");
                }

                // Redirect to machine brands after successful login
                window.location.href = "/machine-brands";
            } catch (error: unknown) {
                const errorMessage = error instanceof Error ? error.message : "Login failed";

                updateAuthState({
                    isAuthenticated: false,
                    user: null,
                    isLoading: false,
                    error: errorMessage,
                });

                // Re-throw error so login page can handle it
                throw new Error(errorMessage);
            }
        },
        [clearError, updateAuthState]
    );

    // Logout
    const logout = useCallback(async (): Promise<void> => {
        try {
            updateAuthState({ isLoading: true });

            // Clear all tokens
            TokenManager.clearAllTokens();

            updateAuthState({
                isAuthenticated: false,
                user: null,
                isLoading: false,
                error: null,
            });

            initializedRef.current = false;

            // Redirect to login page
            window.location.href = "/login";
        } catch {
            // Force clear state even if logout request failed
            TokenManager.clearAllTokens();
            updateAuthState({
                isAuthenticated: false,
                user: null,
                isLoading: false,
                error: null,
            });
            initializedRef.current = false;

            // Still redirect to login page
            window.location.href = "/login";
        }
    }, [updateAuthState]);

    // Refresh token
    const refreshToken = useCallback(async (): Promise<boolean> => {
        try {
            const refreshed = await AuthService.refreshTokenSilently();

            if (!refreshed) {
                await logout();
                return false;
            }

            // Get the new token after successful refresh
            const newToken = TokenManager.getAuthToken();

            if (!newToken) {
                await logout();
                return false;
            }

            // Parse and update user from new token
            try {
                const payload = JWTUtils.decode(newToken);
                if (payload?.user && typeof payload.user === "object") {
                    const user = payload.user as User;
                    updateAuthState({
                        isAuthenticated: true,
                        user,
                        isLoading: false,
                        error: null,
                    });
                    return true;
                }
            } catch {
                // Invalid token
            }

            await logout();
            return false;
        } catch {
            await logout();
            return false;
        }
    }, [logout, updateAuthState]); // Initialize on mount
    useEffect(() => {
        if (!initializedRef.current) {
            initialize();
        }
    }, [initialize]);

    return {
        ...state,
        login,
        logout,
        refreshToken,
        clearError,
        initialize,
    };
}

/**
 * useToken Hook
 * Provides token state and utilities
 */
export function useToken(): UseTokenReturn {
    const [tokenState, setTokenState] = useState({
        authToken: TokenManager.getAuthToken(),
        refreshToken: null, // Will be handled by cookie utility
        isValid: !!TokenManager.getAuthToken(),
        isExpired: false, // Simplified for now
        timeUntilExpiry: null,
    });

    // Update token state
    const updateTokenState = useCallback(() => {
        const currentToken = TokenManager.getAuthToken();
        setTokenState({
            authToken: currentToken,
            refreshToken: null,
            isValid: !!currentToken,
            isExpired: false,
            timeUntilExpiry: null,
        });
    }, []);

    // Refresh token
    const refresh = useCallback(async (): Promise<boolean> => {
        try {
            const refreshed = await AuthService.refreshTokenSilently();
            updateTokenState();
            return refreshed;
        } catch {
            updateTokenState();
            return false;
        }
    }, [updateTokenState]);

    // Listen for token changes
    useEffect(() => {
        // Update token state periodically
        const interval = setInterval(updateTokenState, 30000); // Check every 30 seconds

        // Listen for storage changes
        const handleStorageChange = (event: StorageEvent) => {
            if (event.key === "auth_token") {
                updateTokenState();
            }
        };

        window.addEventListener("storage", handleStorageChange);

        return () => {
            clearInterval(interval);
            window.removeEventListener("storage", handleStorageChange);
        };
    }, [updateTokenState]);

    return {
        ...tokenState,
        refresh,
    };
}

/**
 * useAuthGuard Hook
 * Provides authentication guard functionality
 */
export function useAuthGuard(redirectTo: string = "/login"): {
    isAuthenticated: boolean;
    isLoading: boolean;
    checkAuth: () => boolean;
} {
    const { isAuthenticated, isLoading } = useAuth();

    const checkAuth = useCallback((): boolean => {
        if (!isLoading && !isAuthenticated) {
            // Redirect to login page
            window.location.href = redirectTo;
            return false;
        }
        return isAuthenticated;
    }, [isAuthenticated, isLoading, redirectTo]);

    return {
        isAuthenticated,
        isLoading,
        checkAuth,
    };
}

export default useAuth;
