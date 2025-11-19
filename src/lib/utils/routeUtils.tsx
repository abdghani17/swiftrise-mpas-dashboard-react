/**
 * Route Utilities
 *
 * Utility functions for creating protected and permission-based layouts
 */

import MainLayout from "@/layouts/MainLayout";
import ProtectedRoute from "@/routes/guard/ProtectedRoute";
import React from "react";

export const createProtectedLayout = (component: React.ReactNode) => (
    <ProtectedRoute>
        <MainLayout>{component}</MainLayout>
    </ProtectedRoute>
);

export const createPermissionLayout = (permission: string, component: React.ReactNode) => (
    <ProtectedRoute requiredPermission={permission}>
        <MainLayout>{component}</MainLayout>
    </ProtectedRoute>
);
