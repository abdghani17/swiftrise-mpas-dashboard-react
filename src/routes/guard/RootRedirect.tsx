import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import LoadingOverlay from "../../components/ui/LoadingOverlay";
import { useAuthContext } from "../../lib";

const RootRedirect: React.FC = () => {
    const navigate = useNavigate();
    const { isAuthenticated, isLoading } = useAuthContext();

    useEffect(() => {
        if (isLoading) return;

        if (isAuthenticated) {
            // User is authenticated, redirect to machine brands
            navigate("/machine-brands", { replace: true });
        } else {
            // User is not authenticated, redirect to login
            navigate("/login", { replace: true });
        }
    }, [isAuthenticated, isLoading, navigate]);

    // Show loading while determining authentication status
    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <LoadingOverlay />
            </div>
        );
    }

    // Return null while redirecting
    return null;
};

export default RootRedirect;
