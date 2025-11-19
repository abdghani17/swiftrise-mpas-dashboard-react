/**
 * Library Index - Central export point
 * Exports all authentication, HTTP utilities, and global utilities
 */

// Authentication
export { default as AuthProvider, useAuthContext } from "./auth/AuthProvider";
export { AuthService } from "./auth/authService";
export { useAuth, useAuthGuard, useToken, type AuthState, type AuthUser, type UseAuthReturn, type UseTokenReturn } from "./auth/useAuth";

// HTTP Client
export { HttpClient, HttpClientError, apiClient, rbacApiClient, type HttpClientConfig, type HttpResponse } from "./http/httpClient";
// Storage & Token Management
export { JWTUtils, TokenManager } from "./auth/tokenManager";

// Global Utilities
export {
    convertUTCToDeviceTimezone,
    formatDate,
    formatDateTimeLongSeparated,
    formatDateTimeLongWithTimezone,
    formatDateToDDMMYYYY,
    getDeviceTimezone,
} from "./utils/dateUtils";

export { classNames, combineClasses, conditionalClass } from "./utils/classNamesUtils";

// Re-export types
export type { ApiErrorResponse, AuthError, LoginCredentials, LoginResponse, RefreshTokenResponse } from "./auth/authService";
