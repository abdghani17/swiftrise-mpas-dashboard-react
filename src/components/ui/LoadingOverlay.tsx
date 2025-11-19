import React from "react";

interface LoadingOverlayProps {
    text?: string;
    bgColor?: string;
    spinnerColor?: string;
    showBackdrop?: boolean;
    className?: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
    text = "Loading...",
    bgColor = "bg-white/60",
    spinnerColor = "border-accent-active",
    showBackdrop = true,
    className = "",
}) => {
    const spinner = (
        <div className={`flex flex-col items-center justify-center ${className}`}>
            <div className={`h-10 w-10 animate-spin rounded-full border-4 ${spinnerColor} border-t-transparent`} />
            {text && <p className="mt-4 text-sm font-medium text-gray-700">{text}</p>}
        </div>
    );

    if (!showBackdrop) {
        return spinner;
    }

    return (
        <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center ${bgColor} backdrop-blur-sm`}>
            <div className={`h-10 w-10 animate-spin rounded-full border-4 ${spinnerColor} border-t-transparent`} />
            <p className="mt-4 text-sm font-medium text-gray-700">{text}</p>
        </div>
    );
};

export default LoadingOverlay;
