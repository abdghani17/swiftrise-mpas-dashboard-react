import { lazy } from "react";
import { createProtectedLayout, RouteConfig } from "../index";

// Lazy load error components for better performance
const ErrorPage = lazy(() => import("@/pages/error/ErrorPage"));

// Error routes configuration
export const errorRoutes: RouteConfig[] = [
    {
        path: "/unauthorized",
        element: createProtectedLayout(<ErrorPage statusCode={403} />),
    },
    {
        path: "*",
        element: createProtectedLayout(<ErrorPage statusCode={404} />),
    },
];
