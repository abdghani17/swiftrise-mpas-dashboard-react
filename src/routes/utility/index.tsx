/**
 * Utility Routes Configuration
 *
 * Handles redirects and utility routes that don't fit other categories.
 * These are typically simple redirects or special pages.
 */

import RootRedirect from "@/routes/guard/RootRedirect";
import { lazy } from "react";
import { RouteConfig } from "../index";

// Lazy load utility components for better performance
const HealthCheckPage = lazy(() => import("@/pages/utilities/HealthCheckPage"));
const PongPage = lazy(() => import("@/pages/utilities/PongPage"));

// Utility routes configuration (redirects, etc.)
export const utilityRoutes: RouteConfig[] = [
    {
        path: "/",
        element: <RootRedirect />,
        isPublic: true,
    },
    {
        path: "/v1/utilities/healthcheck",
        element: <HealthCheckPage />,
        isPublic: true,
    },
    {
        path: "/v1/utilities/ping",
        element: <PongPage />,
        isPublic: true,
    },
];
