import { XMarkIcon } from "@heroicons/react/24/outline";
import React, { useEffect } from "react";

interface SidebarPreviewProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    width?: "sm" | "md" | "lg" | "xl" | "2xl";
    actions?: React.ReactNode;
}

const SidebarPreview: React.FC<SidebarPreviewProps> = ({ isOpen, onClose, title, subtitle, children, width = "lg", actions }) => {
    // Close on Escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        if (isOpen) {
            document.addEventListener("keydown", handleEscape);
            // Prevent body scroll when sidebar is open
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "unset";
        };
    }, [isOpen, onClose]);

    const getWidth = () => {
        switch (width) {
            case "sm":
                return "w-full sm:w-80 sm:max-w-80";
            case "md":
                return "w-full sm:w-96 sm:max-w-96";
            case "lg":
                return "w-full sm:w-[28rem] sm:max-w-[28rem]";
            case "xl":
                return "w-full sm:w-[40rem] sm:max-w-[40rem]"; // Full width on mobile, fixed on desktop
            case "2xl":
                return "w-full sm:w-[48rem] sm:max-w-[48rem]";
            default:
                return "w-full sm:w-[28rem] sm:max-w-[28rem]";
        }
    };

    return (
        <>
            {/* Backdrop with blur overlay - only show on desktop */}
            <div
                className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"} hidden sm:block`}
                onClick={onClose}
            />

            {/* Sidebar */}
            <div
                className={`fixed right-0 top-0 z-50 h-full ${getWidth()} flex transform flex-col bg-white shadow-2xl transition-all duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"} sm:border-l sm:border-gray-200`}
            >
                {/* Header - Fixed */}
                <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 px-4 py-4 sm:px-6">
                    <div className="min-w-0 flex-1">
                        <h2 className="truncate text-base font-semibold text-gray-900 sm:text-lg">{title}</h2>
                        {subtitle && <p className="mt-1 truncate text-xs text-gray-500 sm:text-sm">{subtitle}</p>}
                    </div>
                    <button
                        onClick={onClose}
                        className="ml-3 flex-shrink-0 rounded-lg p-2 text-gray-400 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-600 sm:ml-4"
                    >
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </div>

                {/* Actions Bar (if provided) - Fixed */}
                {actions && (
                    <div className="flex-shrink-0 border-b border-gray-200 bg-gray-50 px-4 py-3 sm:px-6">
                        <div className="flex flex-wrap justify-end gap-2">{actions}</div>
                    </div>
                )}

                {/* Content - Scrollable */}
                <div className="accent-scrollbar flex-1 overflow-y-auto">
                    <div className="p-4 sm:p-6">{children}</div>
                </div>
            </div>
        </>
    );
};

export default SidebarPreview;
