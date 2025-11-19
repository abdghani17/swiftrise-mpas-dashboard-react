import { ChevronRightIcon } from "@heroicons/react/24/outline";
import React from "react";

interface InfoSectionProps {
    title: string;
    children: React.ReactNode;
    icon?: React.ReactNode;
    collapsible?: boolean;
    defaultExpanded?: boolean;
}

const InfoSection: React.FC<InfoSectionProps> = ({ title, children, icon, collapsible = false, defaultExpanded = true }) => {
    const [isExpanded, setIsExpanded] = React.useState(defaultExpanded);

    return (
        <div className="mb-6">
            <div
                className={`mb-4 flex items-center gap-3 ${collapsible ? "cursor-pointer hover:text-gray-700" : ""} transition-colors`}
                onClick={collapsible ? () => setIsExpanded(!isExpanded) : undefined}
            >
                {icon && <div className="flex-shrink-0 text-blue-600">{icon}</div>}
                <h3 className="min-w-0 flex-1 text-sm font-bold uppercase tracking-wide text-fontprimary">{title}</h3>
                {collapsible && (
                    <ChevronRightIcon
                        className={`h-4 w-4 flex-shrink-0 text-gray-400 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`}
                    />
                )}
            </div>
            {isExpanded && <div className="space-y-1">{children}</div>}
        </div>
    );
};

interface InfoRowProps {
    label: string;
    value: React.ReactNode;
    fullWidth?: boolean;
    variant?: "default" | "card" | "inline" | "grid";
    icon?: React.ReactNode;
}

export const InfoRow: React.FC<InfoRowProps> = ({ label, value, fullWidth = false, variant = "default", icon }) => {
    if (variant === "card") {
        return (
            <div className="rounded-lg border border-gray-200 p-4 transition-all duration-200 hover:border-gray-300 hover:bg-gray-50/50">
                <div className="flex items-start gap-3">
                    {icon && <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100">{icon}</div>}
                    <div className="min-w-0 flex-1">
                        <dt className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-600">{label}</dt>
                        <dd className="break-words text-sm font-medium text-gray-900">
                            {value || <span className="italic text-gray-400">Not specified</span>}
                        </dd>
                    </div>
                </div>
            </div>
        );
    }

    if (variant === "inline") {
        return (
            <div className="flex items-center justify-between border-b border-gray-100 py-3 last:border-b-0">
                <dt className="flex items-center gap-2 text-sm font-medium text-gray-600">
                    {icon && <span className="text-blue-600">{icon}</span>}
                    {label}
                </dt>
                <dd className="break-words text-right text-sm font-semibold text-gray-900">
                    {value || <span className="italic text-gray-400">-</span>}
                </dd>
            </div>
        );
    }

    if (variant === "grid") {
        return (
            <div className="rounded-lg border border-gray-200 p-3 transition-all duration-200 hover:border-gray-300 hover:bg-gray-50/50">
                <dt className="mb-1 flex items-center gap-2 text-xs font-semibold text-gray-500">
                    {icon && <span className="text-blue-600">{icon}</span>}
                    {label}
                </dt>
                <dd className="break-words text-sm font-medium text-gray-900">{value || <span className="italic text-gray-400">-</span>}</dd>
            </div>
        );
    }

    // Default variant
    return (
        <div className={fullWidth ? "space-y-1" : "grid grid-cols-1 gap-2 sm:grid-cols-3"}>
            <dt
                className={`text-xs font-semibold text-fontprimary ${fullWidth ? "" : "flex items-center sm:text-right"} ${icon ? "flex items-center gap-2" : ""}`}
            >
                {icon && <span className="text-blue-600">{icon}</span>}
                {label}
            </dt>
            <dd className={`break-words text-xs text-fontprimary ${fullWidth ? "" : "sm:col-span-2"}`}>
                {value || <span className="italic text-gray-400">-</span>}
            </dd>
        </div>
    );
};

export default InfoSection;
