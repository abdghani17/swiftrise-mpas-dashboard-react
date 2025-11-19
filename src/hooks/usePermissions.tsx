import { useAuthContext } from "../lib";

export const usePermissions = () => {
    const { user } = useAuthContext();

    const hasPermission = (permission: string, action: string = "read"): boolean => {
        // If no user is logged in, deny access
        if (!user) return false;

        // Only is_administrator = 1 grants all permissions
        if (user.is_administrator === 1) return true;

        // If no permission, deny
        if (!permission) return false;

        // Get from user access
        const userAccess = user.access || {};
        const permissionActions = userAccess[permission] || [];

        return permissionActions.includes(action);
    };

    // New method that accepts permission in "resource.action" format (like from useAuth)
    const hasPermissionFormat = (permissionWithAction: string): boolean => {
        // If no user is logged in, deny access
        if (!user) return false;

        // Only is_administrator = 1 grants all permissions
        if (user.is_administrator === 1) return true;

        // Split permission into resource and action
        const parts = permissionWithAction.split(".");
        if (parts.length !== 2) return false;

        const [resource, action] = parts;
        return hasPermission(resource, action);
    };

    const canCreate = (permission: string) => hasPermission(permission, "create");
    const canUpdate = (permission: string) => hasPermission(permission, "update");
    const canDelete = (permission: string) => hasPermission(permission, "delete");
    const canRead = (permission: string) => hasPermission(permission, "read");
    const canApproval = (permission: string) => hasPermission(permission, "approval");
    const canImport = (permission: string) => hasPermission(permission, "import");

    return {
        hasPermission: hasPermissionFormat, // Export the new format as default
        hasPermissionWithAction: hasPermission, // Keep old format for backward compatibility
        canCreate,
        canUpdate,
        canDelete,
        canRead,
        canApproval,
        canImport,
    };
};
