import { deleteCookie, getCookie, setCookie } from "../utils/cookieUtils";

// Token storage keys
const TOKEN_KEYS = {
    AUTH_TOKEN: "auth_token",
    REFRESH_TOKEN: "refresh_token",
} as const;

// JWT Payload interface
interface JWTPayload {
    exp?: number;
    [key: string]: unknown;
}

// Cookie options
const COOKIE_OPTIONS = {
    AUTH_TOKEN: {
        expires: 1, // 1 day
        secure: import.meta.env.NODE_ENV === "production",
        sameSite: "strict" as const,
        path: "/",
    },
    REFRESH_TOKEN: {
        expires: 7, // 7 days
        secure: import.meta.env.NODE_ENV === "production",
        sameSite: "strict" as const,
        path: "/",
        // httpOnly: true, // Set true di production untuk security
    },
} as const;

/**
 * JWT Token utility functions
 */
export const JWTUtils = {
    /**
     * Decode JWT payload
     */
    decode(token: string): JWTPayload | null {
        try {
            const payload = token.split(".")[1];
            return JSON.parse(atob(payload)) as JWTPayload;
        } catch (error) {
            console.error("Failed to decode JWT token:", error);
            return null;
        }
    },

    isExpired(token: string, bufferSeconds: number = 30): boolean {
        try {
            const payload = this.decode(token);
            if (!payload || typeof payload.exp !== "number") return true;

            const currentTime = Math.floor(Date.now() / 1000);
            return payload.exp <= currentTime + bufferSeconds;
        } catch (error) {
            console.error("Failed to check token expiration:", error);
            return true;
        }
    },

    getExpiration(token: string): Date | null {
        try {
            const payload = this.decode(token);
            if (!payload || typeof payload.exp !== "number") return null;

            return new Date(payload.exp * 1000);
        } catch (error) {
            console.error("Failed to get token expiration:", error);
            return null;
        }
    },
};

/**
 * Main Token Manager Class
 */
export class TokenManager {
    /**
     * Set auth token (localStorage + cookie)
     */
    static setAuthToken(token: string): void {
        try {
            // Store in localStorage
            localStorage.setItem(TOKEN_KEYS.AUTH_TOKEN, token);

            // Store in cookie
            setCookie(TOKEN_KEYS.AUTH_TOKEN, token, COOKIE_OPTIONS.AUTH_TOKEN);
        } catch (error) {
            console.error("Failed to store auth token:", error);
        }
    }

    /**
     * Set refresh token (cookie only)
     */
    static setRefreshToken(token: string): void {
        try {
            setCookie(TOKEN_KEYS.REFRESH_TOKEN, token, COOKIE_OPTIONS.REFRESH_TOKEN);
        } catch (error) {
            console.error("Failed to store refresh token:", error);
        }
    }

    /**
     * Get auth token (localStorage primary, cookie fallback)
     */
    static getAuthToken(): string | null {
        try {
            // Try localStorage first
            const localToken = localStorage.getItem(TOKEN_KEYS.AUTH_TOKEN);
            if (localToken) {
                return localToken;
            }

            // Fallback to cookie
            const cookieToken = getCookie(TOKEN_KEYS.AUTH_TOKEN);
            if (cookieToken) {
                // Sync back to localStorage
                localStorage.setItem(TOKEN_KEYS.AUTH_TOKEN, cookieToken);
                return cookieToken;
            }

            return null;
        } catch (error) {
            console.error("Failed to get auth token:", error);
            return null;
        }
    }

    /**
     * Get refresh token (cookie only)
     */
    static getRefreshToken(): string | null {
        try {
            return getCookie(TOKEN_KEYS.REFRESH_TOKEN);
        } catch (error) {
            console.error("Failed to get refresh token:", error);
            return null;
        }
    }

    /**
     * Store both tokens (used during login/refresh)
     */
    static setTokens(authToken: string, refreshToken: string): void {
        this.setAuthToken(authToken);
        this.setRefreshToken(refreshToken);
    }

    /**
     * Clear all tokens (used during logout)
     */
    static clearAllTokens(): void {
        try {
            // Clear localStorage
            localStorage.removeItem(TOKEN_KEYS.AUTH_TOKEN);

            // Clear cookies
            deleteCookie(TOKEN_KEYS.AUTH_TOKEN);
            deleteCookie(TOKEN_KEYS.REFRESH_TOKEN);
        } catch (error) {
            console.error("Failed to clear tokens:", error);
        }
    }

    /**
     * Check if auth token is expired
     */
    static isAuthTokenExpired(): boolean {
        const token = this.getAuthToken();
        if (!token) return true;
        return JWTUtils.isExpired(token);
    }

    /**
     * Check if we have valid auth
     */
    static hasValidAuth(): boolean {
        const authToken = this.getAuthToken();
        const refreshToken = this.getRefreshToken();

        // Must have refresh token
        if (!refreshToken) return false;

        // If no auth token, we can try to refresh
        if (!authToken) return true;

        // If auth token exists and not expired, we're good
        return !JWTUtils.isExpired(authToken);
    }

    /**
     * Get time until auth token expiry in milliseconds
     */
    static getTimeUntilExpiry(): number | null {
        const authToken = this.getAuthToken();
        if (!authToken) return null;

        const expiration = JWTUtils.getExpiration(authToken);
        if (!expiration) return null;

        const now = Date.now();
        const timeUntilExpiry = expiration.getTime() - now;

        return timeUntilExpiry > 0 ? timeUntilExpiry : 0;
    }

    /**
     * Get token info for debugging
     */
    static getTokenInfo() {
        const authToken = this.getAuthToken();
        const refreshToken = this.getRefreshToken();

        return {
            hasAuthToken: !!authToken,
            hasRefreshToken: !!refreshToken,
            isAuthTokenExpired: authToken ? JWTUtils.isExpired(authToken) : null,
            authTokenExpiration: authToken ? JWTUtils.getExpiration(authToken) : null,
            authTokenPreview: authToken ? `${authToken.substring(0, 20)}...` : null,
            refreshTokenPreview: refreshToken ? `${refreshToken.substring(0, 20)}...` : null,
        };
    }
}

export default TokenManager;
