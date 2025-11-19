import { lazy } from "react";
import { RouteConfig } from "../index";

// Lazy load machine brand components for better performance
const MachineBrandList = lazy(() => import("@/pages/machine-brand/MachineBrandList"));
const MachineBrandAddPage = lazy(() => import("@/pages/machine-brand/MachineBrandAdd"));
const MachineBrandUpdatePage = lazy(() => import("@/pages/machine-brand/MachineBrandUpdate"));

// Machine Brand routes configuration
export const MachineBrandRoutes: RouteConfig[] = [
    {
        path: "/machine-brands",
        element: <MachineBrandList />,
        permission: "multiparts_machine_brands",
    },
    {
        path: "/machine-brands/add",
        element: <MachineBrandAddPage />,
        permission: "multiparts_machine_brands",
    },
    {
        path: "/machine-brands/:id/edit",
        element: <MachineBrandUpdatePage />,
        permission: "multiparts_machine_brands",
    },
];
