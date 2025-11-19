import { XMarkIcon } from "@heroicons/react/24/outline";
import React from "react";
import Button from "./Button";

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title?: React.ReactNode;
    children: React.ReactNode;
    footer?: React.ReactNode;
    widthClass?: string; // e.g. "min-w-[300px] max-w-lg"
    showCloseButton?: boolean;
    backdropClass?: string;
    modalClass?: string;
    className?: string;
}

const Modal: React.FC<ModalProps> = ({
    open,
    onClose,
    title,
    children,
    footer,
    widthClass = "min-w-[00px] max-w-lg",
    showCloseButton = true,
    backdropClass = "bg-black/40",
    modalClass = "",
    className = "",
}) => {
    if (!open) return null;
    return (
        <div className={`fixed inset-0 z-50 flex items-center justify-center ${backdropClass}`}>
            <div className={`relative rounded bg-white p-6 shadow-lg ${widthClass} ${modalClass} ${className || ""}`}>
                {showCloseButton && (
                    <Button
                        className="absolute right-2 top-2 border-none text-accent hover:text-accent-active"
                        onClick={onClose}
                        aria-label="Close"
                        type="button"
                        variant="secondary"
                    >
                        <XMarkIcon className="size-5" title="Close" />
                    </Button>
                )}
                {title && <h2 className="mb-2 text-lg font-bold">{title}</h2>}
                <div className="mb-2">{children}</div>
                {footer && <div className="mt-4">{footer}</div>}
            </div>
        </div>
    );
};

export default Modal;
