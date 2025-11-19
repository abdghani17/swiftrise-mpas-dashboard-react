"use client";

import { Bars3Icon } from "@heroicons/react/20/solid";
import React from "react";

interface TopnavProps {
    setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function Topnav({ setSidebarOpen }: TopnavProps) {
    return (
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 sm:gap-x-6 sm:px-6 lg:hidden">
            {/* Sidebar Toggle for Mobile */}
            <button type="button" onClick={() => setSidebarOpen(true)} className="-m-2.5 bg-white p-2.5 text-gray-900">
                <span className="sr-only">Open sidebar</span>
                <Bars3Icon aria-hidden="true" className="size-6" />
            </button>

            {/* Add additional topnav content here */}
        </div>
    );
}
