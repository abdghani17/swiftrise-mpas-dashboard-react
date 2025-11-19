import axios from "axios";
import { AuthService } from "../auth/authService";
import { TokenManager } from "../auth/tokenManager";

// Setup axios interceptors like your Laravel pattern
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function subscribeTokenRefresh(cb: (token: string) => void) {
    refreshSubscribers.push(cb);
}

function onRrefreshed(token: string) {
    refreshSubscribers.map(cb => cb(token));
    refreshSubscribers = [];
}

// Response interceptor to handle token refresh
axios.interceptors.response.use(
    response => {
        // Check for new token in headers (if your backend sends it)
        const newToken = response.headers["x-new-auth-token"];
        if (newToken) {
            localStorage.setItem("auth_token", newToken);
        }
        return response;
    },
    async error => {
        const originalRequest = error.config;

        // If token expired and we haven't already tried to refresh
        if (AuthService.isTokenExpiredError(error) && !originalRequest._retry) {
            if (isRefreshing) {
                // If we're already refreshing, wait for it to complete
                return new Promise(resolve => {
                    subscribeTokenRefresh((token: string) => {
                        originalRequest.headers["Authorization"] = `Bearer ${token}`;
                        resolve(axios(originalRequest));
                    });
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const refreshed = await AuthService.refreshTokenSilently();

                if (refreshed) {
                    isRefreshing = false;
                    const newToken = TokenManager.getAuthToken();
                    onRrefreshed(newToken || "");

                    // Retry original request with new token
                    originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
                    return axios(originalRequest);
                } else {
                    // Refresh failed, clear tokens and redirect to login
                    TokenManager.clearAllTokens();
                    window.location.href = "/login";
                    return Promise.reject(error);
                }
            } catch (refreshError) {
                isRefreshing = false;
                TokenManager.clearAllTokens();
                window.location.href = "/login";
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

// Request interceptor to add auth token
axios.interceptors.request.use(
    config => {
        // Add token for RBAC API calls
        if (config.url?.includes(import.meta.env.VITE_APP_RBAC_USER_API_BASE_URL || "")) {
            const token = TokenManager.getAuthToken();
            if (token) {
                config.headers["Authorization"] = `Bearer ${token}`;
            }
        }

        // Add token for MechHub/Multiparts API calls
        if (config.url?.includes(import.meta.env.VITE_APP_MULTIPARTS_API_BASE_URL || "")) {
            const token = TokenManager.getAuthToken();
            if (token) {
                config.headers["Authorization"] = `Bearer ${token}`;
            }
        }

        // Add CSRF token for same-origin requests (if using Laravel CSRF)
        if (!config.url?.includes("http") || config.url?.startsWith(window.location.origin)) {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");
            if (csrfToken) {
                config.headers["X-CSRF-TOKEN"] = csrfToken;
            }

            // Add X-Auth-Token for Laravel middleware pattern
            const token = TokenManager.getAuthToken();
            if (token) {
                config.headers["X-Auth-Token"] = token;
            }
        }

        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

export default axios;
