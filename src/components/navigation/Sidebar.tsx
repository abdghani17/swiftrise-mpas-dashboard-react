import { NavGroup, navigation, NavItem } from "@/constants/navigations";
import { useAuth } from "@/lib/auth/useAuth";
import cn from "@/lib/utils/classNamesUtils";
import { Dialog, Menu, Transition } from "@headlessui/react";
import { ArrowRightStartOnRectangleIcon, ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import React, { Fragment, useState } from "react";
import { Link, useLocation } from "react-router-dom";

interface SidebarProps {
    sidebarOpen: boolean;
    setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

interface UserMenuItem {
    name: string;
    href: string;
    icon: React.ElementType;
    action?: string;
    description: string;
}

export default function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
    // App version from environment
    const appVersion = import.meta.env.VITE_APP_VERSION || "1.0.0";
    const location = useLocation();

    // Get user from auth context
    const { user, logout, isLoading } = useAuth();

    // Collapse state per group title
    const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

    // Show loading state
    if (isLoading) {
        return (
            <div className="fixed inset-y-0 z-50 flex w-72 flex-col">
                <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r bg-white px-6 pb-4">
                    {/* Logo Header */}
                    <div className="flex h-16 shrink-0 items-center">
                        <div className="h-8 w-32 animate-pulse rounded bg-gray-200"></div>
                    </div>

                    {/* Navigation Skeleton */}
                    <nav className="mt-4 flex min-h-0 flex-1 flex-col">
                        <div className="flex-1 overflow-y-auto px-2">
                            <ul className="flex flex-col gap-y-3">
                                {[1, 2, 3].map(group => (
                                    <li key={group}>
                                        <div className="mb-2 h-4 w-20 animate-pulse rounded bg-gray-200"></div>
                                        <ul className="space-y-1">
                                            {[1, 2, 3, 4].map(item => (
                                                <li key={item}>
                                                    <div className="h-8 w-full animate-pulse rounded bg-gray-200"></div>
                                                </li>
                                            ))}
                                        </ul>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Footer Skeleton */}
                        <div className="shrink-0 px-2">
                            <div className="mb-2 h-16 w-full animate-pulse rounded bg-gray-200"></div>
                            <div className="flex justify-center">
                                <div className="h-4 w-16 animate-pulse rounded bg-gray-200"></div>
                            </div>
                        </div>
                    </nav>
                </div>
            </div>
        );
    }

    // Show fallback if no user
    if (!user) {
        return (
            <div className="fixed inset-y-0 z-50 flex w-72 flex-col">
                <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r bg-white px-6 pb-4">
                    <nav className="mt-4 flex min-h-0 flex-1 flex-col">
                        <div className="flex-1 overflow-y-auto px-2">
                            <div className="flex h-full items-center justify-center">
                                <div className="text-center text-gray-400">
                                    <p className="text-sm">Authentication required</p>
                                </div>
                            </div>
                        </div>
                    </nav>
                </div>
            </div>
        );
    }

    const handleLogout = async () => {
        await logout();
    };

    const isCurrentPath = (href: string) => {
        return location.pathname === href || location.pathname.startsWith(href + "/");
    };

    // Function to check if user has access to a specific permission and action
    const hasAccess = (permission?: string, action: string = "read"): boolean => {
        if (!user) return false;
        if (user.is_administrator === 1) return true;
        if (!permission) return true;
        const userAccess = user.access || {};
        const permissionActions = userAccess[permission] || [];
        return permissionActions.includes(action);
    };

    // Function to filter navigation items based on user permissions
    const filterNavItemsByAccess = (items: NavItem[]): NavItem[] => {
        if (user?.is_administrator === 1) return items;
        return items.filter(item => {
            if (!item.permission) return true;
            if (item.external) return true;
            const requiredAction = item.action || "read";
            return hasAccess(item.permission, requiredAction);
        });
    };

    // Function to filter navigation groups
    const filterNavGroupsByAccess = (groups: NavGroup[]): NavGroup[] => {
        return groups
            .map(group => ({
                ...group,
                items: filterNavItemsByAccess(group.items),
            }))
            .filter(group => group.items.length > 0);
    };

    const filteredNavigation = filterNavGroupsByAccess(navigation);

    const toggleGroup = (title: string) => {
        setCollapsedGroups(prev => ({ ...prev, [title]: !prev[title] }));
    };

    const renderNavGroup = (group: NavGroup) => {
        const isCollapsed = collapsedGroups[group.title];
        return (
            <li key={group.title}>
                <button
                    type="button"
                    onClick={() => toggleGroup(group.title)}
                    className="flex w-full items-center justify-between text-xs font-normal text-accent focus:outline-none"
                >
                    <span className="-ml-1 truncate text-left">{group.title}</span>
                    {isCollapsed ? <ChevronRightIcon className="h-4 w-4 text-accent" /> : <ChevronDownIcon className="h-4 w-4 text-accent" />}
                </button>

                {!isCollapsed && (
                    <ul className="space-y-1">
                        {group.items.map(item => {
                            const current = item.href ? isCurrentPath(item.href) : false;
                            const Icon = item.icon;

                            const commonClass = cn(
                                current
                                    ? "rounded-md bg-gradient-to-br from-accent-active to-accent-active/80 text-white"
                                    : "rounded-md text-fontprimary hover:bg-gradient-to-br hover:from-accent-active hover:to-accent-active/80 hover:text-white",
                                "group flex w-full items-center gap-x-3 p-2 text-xs font-medium"
                            );

                            const iconEl = Icon && <Icon className="size-5 shrink-0" aria-hidden="true" />;

                            return (
                                <li key={item.name}>
                                    {item.external ? (
                                        <a href={item.href} target="_blank" rel="noopener noreferrer" className={commonClass}>
                                            {iconEl}
                                            <span className="min-w-0 flex-1 truncate">{item.name}</span>
                                        </a>
                                    ) : (
                                        <Link to={item.href || "#"} className={commonClass}>
                                            {iconEl}
                                            <span className="min-w-0 flex-1 truncate">{item.name}</span>
                                        </Link>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </li>
        );
    };

    // User menu items
    const userMenuItems: UserMenuItem[] = [
        {
            name: "Sign out",
            href: "#",
            icon: ArrowRightStartOnRectangleIcon,
            action: "logout",
            description: "Sign out of your account",
        },
    ];

    const handleMenuItemClick = (item: UserMenuItem, e: React.MouseEvent<Element, MouseEvent>) => {
        if (item.action === "logout") {
            e.preventDefault();
            handleLogout();
        }
    };

    const renderSidebarContent = () => (
        <div className="flex h-full flex-col overflow-hidden">
            {/* Logo Header - Fixed */}
            <div className="flex h-16 shrink-0 items-center">
                <img src="" alt="Logo" className="mx-auto mt-2 pr-6" />
            </div>

            {/* Navigation - Scrollable */}
            <nav className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden">
                <div className="accent-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-2">
                    <ul className="flex flex-col gap-y-3 pb-4">{filteredNavigation.map(renderNavGroup)}</ul>
                </div>

                {/* Footer - Fixed at bottom */}
                <div className="shrink-0 px-2">
                    {/* User Profile Menu */}
                    <Menu as="div" className="relative mb-2">
                        <Menu.Button className="w-full rounded-xl bg-gradient-to-r from-accent-active/10 to-accent-active/5 p-3 backdrop-blur-sm transition-all duration-200 hover:from-accent-active/15 hover:to-accent-active/10 focus:outline-none focus:ring-2 focus:ring-accent-active/20">
                            <div className="flex min-w-0 items-center justify-between">
                                <div className="flex min-w-0 flex-1 items-center space-x-3">
                                    <div className="relative flex-shrink-0">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-active to-accent-active/80 shadow-lg">
                                            <span className="text-sm font-bold text-white">{user?.name?.charAt(0)?.toUpperCase() || "U"}</span>
                                        </div>
                                        {/* Online indicator */}
                                        <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-400 ring-2 ring-white"></div>
                                    </div>
                                    <div className="min-w-0 flex-1 text-left">
                                        <p className="truncate text-xs font-semibold text-fontprimary" title={user?.name}>
                                            {user?.name}
                                        </p>
                                        <p className="truncate text-xs text-accent" title={user?.department_name}>
                                            {user?.department_name}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex-shrink-0">
                                    <ChevronRightIcon className="h-4 w-4 text-accent transition-transform duration-200 group-hover:rotate-90" />
                                </div>
                            </div>
                        </Menu.Button>

                        <Transition
                            as={Fragment}
                            enter="transition ease-out duration-200"
                            enterFrom="transform opacity-0 scale-95 translate-y-2"
                            enterTo="transform opacity-100 scale-100 translate-y-0"
                            leave="transition ease-in duration-150"
                            leaveFrom="transform opacity-100 scale-100 translate-y-0"
                            leaveTo="transform opacity-0 scale-95 translate-y-2"
                        >
                            <Menu.Items className="absolute bottom-full left-0 right-0 mb-2 origin-bottom rounded-xl border border-border/20 bg-white/95 py-2 shadow-xl ring-1 ring-black/5 backdrop-blur-xl focus:outline-none">
                                {userMenuItems.map(item => (
                                    <Menu.Item key={item.name}>
                                        {({ active }) => (
                                            <Link
                                                to={item.href}
                                                onClick={e => handleMenuItemClick(item, e)}
                                                className={cn(
                                                    "flex items-center space-x-3 px-3 py-2.5 text-sm transition-all duration-150",
                                                    active
                                                        ? "bg-accent-active/10 text-accent-active"
                                                        : "text-fontprimary hover:bg-accent-active/5 hover:text-accent-active",
                                                    item.action === "logout" && "text-red-600 hover:bg-red-50 hover:text-red-700"
                                                )}
                                            >
                                                <item.icon className="h-4 w-4 shrink-0" />
                                                <div className="min-w-0 flex-1">
                                                    <div className="font-medium">{item.name}</div>
                                                    <div className="truncate text-xs opacity-70">{item.description}</div>
                                                </div>
                                            </Link>
                                        )}
                                    </Menu.Item>
                                ))}
                            </Menu.Items>
                        </Transition>
                    </Menu>

                    {/* Version Badge */}
                    <div className="flex items-center justify-center pb-0 sm:pb-4">
                        <span className="inline-flex items-center truncate rounded-full text-xs font-medium text-accent">Version: {appVersion}</span>
                    </div>
                </div>
            </nav>
        </div>
    );

    return (
        <>
            {/* Sidebar for Desktop */}
            <div className="lg:z-5 hidden px-2 lg:fixed lg:inset-y-0 lg:flex lg:h-screen lg:w-64 lg:flex-col lg:border-r lg:border-border lg:bg-card">
                {renderSidebarContent()}
            </div>

            {/* Mobile Sidebar */}
            <Transition.Root show={sidebarOpen} as={Fragment}>
                <Dialog as="div" className="relative z-50 lg:hidden" onClose={setSidebarOpen}>
                    {/* Backdrop */}
                    <Transition.Child
                        as={Fragment}
                        enter="transition-opacity ease-linear duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="transition-opacity ease-linear duration-300"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
                    </Transition.Child>

                    <div className="fixed inset-0 flex">
                        {/* Sidebar Panel */}
                        <Transition.Child
                            as={Fragment}
                            enter="transition ease-in-out duration-300 transform"
                            enterFrom="-translate-x-full"
                            enterTo="translate-x-0"
                            leave="transition ease-in-out duration-300 transform"
                            leaveFrom="translate-x-0"
                            leaveTo="-translate-x-full"
                        >
                            <Dialog.Panel className="relative mr-16 flex w-full max-w-sm flex-1 flex-col bg-card px-4 pb-4 shadow-xl">
                                {renderSidebarContent()}
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </Dialog>
            </Transition.Root>
        </>
    );
}
