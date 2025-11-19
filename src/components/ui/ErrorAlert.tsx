import { CheckCircleIcon, ExclamationCircleIcon, ExclamationTriangleIcon, InformationCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";
import React from "react";

type AlertVariant = "success" | "error" | "warning" | "info";

interface AlertProps {
    message: string;
    onClose?: () => void;
    variant?: AlertVariant;
}

const variantStyles: Record<AlertVariant, { icon: React.ReactNode; bg: string; text: string; border: string }> = {
    success: {
        icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
        bg: "bg-green-50",
        text: "text-green-700",
        border: "border-green-300",
    },
    error: {
        icon: <ExclamationCircleIcon className="h-5 w-5 text-red-600" />,
        bg: "bg-red-50",
        text: "text-red-700",
        border: "border-red-300",
    },
    warning: {
        icon: <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />,
        bg: "bg-red-50",
        text: "bg-red-100",
        border: "border-red-300",
    },
    info: {
        icon: <InformationCircleIcon className="h-5 w-5 text-accent-active" />,
        bg: "bg-blue-50",
        text: "text-blue-700",
        border: "border-blue-300",
    },
};

const Alert: React.FC<AlertProps> = ({ message, onClose, variant = "info" }) => {
    const style = variantStyles[variant];

    return (
        <div
            className={`relative flex items-start gap-2 rounded-md border px-4 py-3 text-sm shadow-sm ${style.bg} ${style.text} ${style.border}`}
            role="alert"
        >
            <div className="mt-0.5">{style.icon}</div>
            <div className="flex-1 text-red-700">{message}</div>
            {onClose && (
                <button onClick={onClose} className="absolute -right-2 top-1 cursor-pointer text-red-500" aria-label="Close">
                    <XMarkIcon className="h-4 w-4" />
                </button>
            )}
        </div>
    );
};

export default Alert;
