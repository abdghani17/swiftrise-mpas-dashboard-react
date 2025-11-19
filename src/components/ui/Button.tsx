import classNames from "@/lib/utils/classNamesUtils";
import React from "react";

type ButtonVariant = "primary" | "success" | "warning" | "login" | "prev" | "search" | "add" | "logout" | "secondary";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children?: React.ReactNode;
    icon?: React.ReactNode;
    iconPosition?: "left" | "right" | "center";
    variant?: ButtonVariant;
    href?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
    primary: "justify-center bg-accent-active text-xs font-normal text-primary hover:bg-accent-activehover focus-visible:outline-accent-active",
    success: "bg-green-600 hover:bg-green-500 focus-visible:outline-green-600",
    warning: "bg-yellow-500 hover:bg-yellow-400 focus-visible:outline-yellow-500 text-primary",
    add: "justify-center rounded-md text-xs bg-gradient-to-br from-accent-active hover:from-accent-activehover to-accent-active/80 hover:to-accent-active/80 text-white hover:text-white border-none focus:outline-none",
    secondary:
        "justify-center rounded-md text-xs text-fontprimary border border-fontprimary hover:text-accent-active hover:border-accent-active focus:outline-none",
    login: "flex w-full justify-center rounded-md border border-transparent bg-accent-active px-4 py-2 text-sm font-medium text-white hover:bg-activehover focus:outline-none",
    logout: "font-normal border border-fontprimary text-sm text-fontprimary hover:text-red-500 hover:border-red-500 focus:outline-none",
    prev: "justify-center px-4 py-2 text-sm font-medium text-fontprimary hover:text-accent-active focus:outline-none",
    search: "flex items-center justify-center rounded-md px-4 py-2 bg-gray-200 text-sm text-fontprimary hover:bg-gray-300",
};

export default function Button({ children, icon, iconPosition = "left", variant = "primary", className, href, ...props }: ButtonProps) {
    const isOnlyIcon = !children && icon;
    const iconSizeClass = "size-5";
    const cn = classNames(
        "inline-flex items-center gap-x-1.5 rounded-md px-3 py-2 text-sm font-semibold transition duration-300 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2",
        isOnlyIcon ? "p-2" : "px-3 py-2 text-sm font-semibold",
        variantStyles[variant],
        className
    );

    const renderIcon = () => {
        if (!icon) return null;
        if (iconPosition === "center" || isOnlyIcon) {
            return <span className={iconSizeClass}>{icon}</span>;
        }
        if (iconPosition === "left") {
            return <span className={classNames("-ml-1", iconSizeClass)}>{icon}</span>;
        }
        if (iconPosition === "right") {
            return <span className={classNames("-mr-1", iconSizeClass)}>{icon}</span>;
        }
    };

    const content = (
        <>
            {(iconPosition === "left" || isOnlyIcon) && renderIcon()}
            {children && <span>{children}</span>}
            {iconPosition === "right" && renderIcon()}
        </>
    );

    if (href) {
        return (
            <a href={href} className={cn}>
                {content}
            </a>
        );
    }

    return (
        <button type="button" className={cn} {...props}>
            {content}
        </button>
    );
}
