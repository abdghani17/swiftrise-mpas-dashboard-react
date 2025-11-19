import { LoadingOverlay } from "@/components/ui";
import { useAuth } from "@/lib/auth/useAuth";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface LoginPageGuardProps {
    children: React.ReactNode;
}

export const LoginPageGuard: React.FC<LoginPageGuardProps> = ({ children }) => {
    const { isLoading, initialize } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const checkAuth = async () => {
            const isAuth = await initialize();
            if (isAuth) {
                // User is already authenticated, redirect to machine brands
                navigate("/machine-brands", { replace: true });
            }
        };

        checkAuth();
    }, [initialize, navigate]);

    // Show loading while checking authentication
    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <LoadingOverlay />
            </div>
        );
    }

    // If not authenticated, show the login page
    return <>{children}</>;
};
