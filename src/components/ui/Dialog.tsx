"use client";

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { CheckCircleIcon, ExclamationTriangleIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import React from "react";

type DialogVariant = "delete" | "create" | "update" | "custom";

interface CustomDialogProps {
    open: boolean;
    onClose: (open: boolean) => void;
    title?: React.ReactNode;
    description?: React.ReactNode;
    icon?: React.ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    confirmColor?: string;
    cancelColor?: string;
    onConfirm?: () => void;
    loading?: boolean;
    children?: React.ReactNode;
    variant?: DialogVariant;
}

const variantConfig: Record<
    DialogVariant,
    {
        icon: React.ReactNode;
        confirmLabel: string;
        confirmColor: string;
        cancelLabel: string;
        cancelColor: string;
        defaultTitle: string;
    }
> = {
    delete: {
        icon: <ExclamationTriangleIcon aria-hidden="true" className="size-6 text-red-600" />,
        confirmLabel: "Delete",
        confirmColor: "bg-red-600 hover:bg-red-500 text-white",
        cancelLabel: "Cancel",
        cancelColor: "text-gray-900 focus:outline-none",
        defaultTitle: "Delete Data",
    },
    create: {
        icon: <CheckCircleIcon aria-hidden="true" className="size-6 text-green-600" />,
        confirmLabel: "Create",
        confirmColor: "bg-green-600 hover:bg-green-500 text-white",
        cancelLabel: "Cancel",
        cancelColor: "text-gray-900 focus:outline-none",
        defaultTitle: "Create Data",
    },
    update: {
        icon: <PencilSquareIcon aria-hidden="true" className="size-6 text-blue-600" />,
        confirmLabel: "Update",
        confirmColor: "bg-blue-600 hover:bg-blue-500 text-white",
        cancelLabel: "Cancel",
        cancelColor: "text-gray-900 focus:outline-none",
        defaultTitle: "Update Data",
    },
    custom: {
        icon: <ExclamationTriangleIcon aria-hidden="true" className="size-6 text-gray-600" />,
        confirmLabel: "Confirm",
        confirmColor: "bg-gray-600 hover:bg-gray-500 text-white",
        cancelLabel: "Cancel",
        cancelColor: "text-gray-900 focus:outline-none",
        defaultTitle: "Are you sure?",
    },
};

const CustomDialog: React.FC<CustomDialogProps> = ({
    open,
    onClose,
    title,
    description,
    icon,
    confirmLabel,
    cancelLabel,
    confirmColor,
    cancelColor,
    onConfirm,
    loading = false,
    children,
    variant = "custom",
}) => {
    const config = variantConfig[variant];

    return (
        <Dialog open={open} onClose={onClose} className="relative z-10">
            <DialogBackdrop
                transition
                className="data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in fixed inset-0 bg-gray-500/75 transition-opacity"
            />
            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <DialogPanel
                        transition
                        className="data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in data-closed:sm:translate-y-0 data-closed:sm:scale-95 relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg"
                    >
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            <div className="sm:flex sm:items-start">
                                <div
                                    className={`mx-auto flex size-12 shrink-0 items-center justify-center rounded-full ${variant === "delete" ? "bg-red-100" : variant === "create" ? "bg-green-100" : variant === "update" ? "bg-blue-100" : "bg-gray-100"} sm:mx-0 sm:size-10`}
                                >
                                    {icon ?? config.icon}
                                </div>
                                <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                                    <DialogTitle as="h3" className="text-base font-semibold text-gray-900">
                                        {title ?? config.defaultTitle}
                                    </DialogTitle>
                                    <div className="mt-2">
                                        {description && <p className="text-sm text-gray-500">{description}</p>}
                                        {children}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                            <button
                                type="button"
                                onClick={() => {
                                    if (onConfirm) onConfirm();
                                    onClose(false);
                                }}
                                className={`shadow-xs inline-flex w-full justify-center rounded-md px-3 py-2 text-sm font-semibold sm:ml-3 sm:w-auto ${confirmColor ?? config.confirmColor}`}
                                disabled={loading}
                            >
                                {loading ? "Processing..." : (confirmLabel ?? config.confirmLabel)}
                            </button>
                            <button
                                type="button"
                                data-autofocus
                                onClick={() => onClose(false)}
                                className={`shadow-xs mt-3 inline-flex w-full justify-center rounded-md px-3 py-2 text-sm font-semibold ring-1 ring-inset ring-gray-300 sm:mt-0 sm:w-auto ${cancelColor ?? config.cancelColor}`}
                                disabled={loading}
                            >
                                {cancelLabel ?? config.cancelLabel}
                            </button>
                        </div>
                    </DialogPanel>
                </div>
            </div>
        </Dialog>
    );
};

export default CustomDialog;
