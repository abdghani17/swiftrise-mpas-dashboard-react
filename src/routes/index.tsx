/**
 * Routes Configuration & Utilities
 *
 * This file only provides routing utilities, not route exports.
 * Routes are imported directly from their respective modules.
 */

// Core React Router
import React from "react";
import { Route } from "react-router-dom";

// Route utilities
import { createPermissionLayout, createProtectedLayout } from "@/lib/utils/routeUtils";

export interface RouteConfig {
    /** The URL path for the route */
    path: string;
    /** The React element to render */
    element: React.ReactNode;
    /** Optional permission required to access this route */
    permission?: string;
    /** Whether this is a public route (no auth required) */
    isPublic?: boolean;
}

// Re-export utilities for convenience
export { createPermissionLayout, createProtectedLayout };

export const createRoutesFromConfig = (configs: RouteConfig[]) => {
    return configs.map((config, index) => <Route key={config.path + index} path={config.path} element={config.element} />);
};

export const createPermissionRoutes = (configs: RouteConfig[]) => {
    return configs.map((config, index) => {
        const element = config.permission ? createPermissionLayout(config.permission, config.element) : config.element;

        return <Route key={config.path + index} path={config.path} element={element} />;
    });
};
