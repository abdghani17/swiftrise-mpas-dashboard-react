import { LoadingOverlay } from "@/components/ui";
import { usePermissions } from "@/hooks/usePermissions";
import { useAuthContext } from "@/lib";
import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredPermission?: string;
    requireAuth?: boolean;
    redirectIfAuthenticated?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredPermission, requireAuth = true, redirectIfAuthenticated = false }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, isAuthenticated, isLoading } = useAuthContext();
    const { hasPermissionWithAction } = usePermissions();

    useEffect(() => {
        if (isLoading) return;

        // If this is a login redirect route and user is authenticated
        if (redirectIfAuthenticated && isAuthenticated) {
            const returnUrl = new URLSearchParams(location.search).get("returnUrl");
            navigate(returnUrl || "/machine-brands", { replace: true });
            return;
        }

        // If authentication is required but user is not authenticated
        if (requireAuth && !isAuthenticated) {
            navigate(`/login`, { replace: true });
            return;
        }

        // If specific permission is required and user is authenticated
        if (requiredPermission && isAuthenticated) {
            // Use hasPermissionWithAction for legacy format (resource, action)
            const hasAccess = hasPermissionWithAction(requiredPermission, "read");

            if (!hasAccess) {
                navigate("/unauthorized", { replace: true });
                return;
            }
        }
    }, [
        isAuthenticated,
        isLoading,
        user,
        requiredPermission,
        requireAuth,
        redirectIfAuthenticated,
        navigate,
        location.pathname,
        location.search,
        hasPermissionWithAction,
    ]);

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <LoadingOverlay />
            </div>
        );
    }

    if (redirectIfAuthenticated && isAuthenticated) {
        return null;
    }

    if (requireAuth && !isAuthenticated) {
        return null;
    }

    if (requiredPermission && isAuthenticated && !hasPermissionWithAction(requiredPermission, "read")) {
        return null;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
