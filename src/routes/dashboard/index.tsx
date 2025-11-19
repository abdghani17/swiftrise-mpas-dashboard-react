/**
 * Dashboard Routes Configuration
 *
 * Routes for dashboard pages
 */

import { lazy } from "react";
import { RouteConfig } from "../index";

// Lazy load dashboard page
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage"));

export const dashboardRoutes: RouteConfig[] = [
    {
        path: "/dashboard",
        element: <DashboardPage />,
    },
];
