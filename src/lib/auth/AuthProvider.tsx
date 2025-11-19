/**
 * Auth Context Provider
 * Provides global authentication state to the app
 */

import React, { createContext, ReactNode, useContext, useEffect } from "react";
import { useAuth, UseAuthReturn } from "./useAuth";

// Create auth context
const AuthContext = createContext<UseAuthReturn | undefined>(undefined);

// Auth Provider Props
interface AuthProviderProps {
    children: ReactNode;
}

/**
 * Auth Provider Component
 */
export function AuthProvider({ children }: AuthProviderProps): React.JSX.Element {
    const authValue = useAuth();

    // Initialize auth on mount
    useEffect(() => {
        authValue.initialize();
    }, [authValue]);

    return <AuthContext.Provider value={authValue}>{children}</AuthContext.Provider>;
}

/**
 * useAuthContext Hook
 * Hook to use auth context
 */
export function useAuthContext(): UseAuthReturn {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuthContext must be used within an AuthProvider");
    }
    return context;
}

export default AuthProvider;
