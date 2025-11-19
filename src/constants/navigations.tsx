import { LayoutDashboard, Tag } from "lucide-react";
import React from "react";

export interface NavItem {
    name: string;
    href?: string;
    icon?: React.ElementType;
    children?: NavItem[];
    external?: boolean;
    permission?: string;
    action?: string;
    dynamic?: boolean;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export const navigation: NavGroup[] = [
    {
        title: "Menu",
        items: [
            {
                name: "Dashboard",
                href: "/dashboard",
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: "Master Data Machines",
        items: [
            {
                name: "Brands",
                href: "/machine-brands",
                icon: Tag,
                permission: "multiparts_machine_brands",
            },
        ],
    },
];
