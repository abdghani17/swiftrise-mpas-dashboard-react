/**
 * Authentication Routes Configuration
 *
 * Handles login, logout, and password management routes.
 * Some routes are public (login), others require authentication.
 */

import ProtectedRoute from "@/routes/guard/ProtectedRoute";
import { lazy } from "react";
import { RouteConfig } from "../index";

// Lazy load auth components for better performance
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const ForceChangePasswordPage = lazy(() => import("@/pages/auth/ForceChangePasswordPage"));

// Authentication routes configuration
export const authRoutes: RouteConfig[] = [
    {
        path: "/login",
        element: (
            <ProtectedRoute requireAuth={false} redirectIfAuthenticated={true}>
                <LoginPage />
            </ProtectedRoute>
        ),
        isPublic: true,
    },
    {
        path: "/force-change-password",
        element: (
            <ProtectedRoute>
                <ForceChangePasswordPage />
            </ProtectedRoute>
        ),
    },
];
