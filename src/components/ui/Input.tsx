import { EyeIcon, EyeSlashIcon, XMarkIcon } from "@heroicons/react/24/outline";
import React, { useState } from "react";
import Skeleton from "./Skeleton";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    id: string;
    error?: string;
    placeholder?: string;
    onlyNumbers?: boolean;
    onlyLetters?: boolean;
    allowDot?: boolean;
    maxLength?: number;
    loading?: boolean;
    isSearch?: boolean;
    onClear?: () => void;
    required?: boolean;
    showPasswordToggle?: boolean;
};
const Input = React.forwardRef<HTMLInputElement, InputProps>(
    (
        {
            label,
            id,
            error,
            placeholder,
            onlyNumbers,
            onlyLetters,
            maxLength,
            loading,
            isSearch = false,
            onClear,
            disabled,
            allowDot,
            required,
            showPasswordToggle = false,
            type,
            ...props
        },
        ref
    ) => {
        const [showPassword, setShowPassword] = useState(false);

        const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
            let { value } = e.target;

            if (onlyNumbers) {
                // Izinkan angka dan titik jika allowDot true
                value = allowDot ? value.replace(/[^0-9.]/g, "") : value.replace(/[^0-9]/g, "");
            }
            if (onlyLetters) {
                value = value.replace(/[^a-zA-Z\s]/g, "");
            }
            if (maxLength && value.length > maxLength) {
                value = value.slice(0, maxLength);
            }

            // Update the input value
            e.target.value = value;

            // Call the original onChange if provided (for react-hook-form)
            if (props.onChange) {
                // Create a new event with the processed value
                const processedEvent = {
                    ...e,
                    target: {
                        ...e.target,
                        value: value,
                    },
                };
                props.onChange(processedEvent as React.ChangeEvent<HTMLInputElement>);
            }
        };

        if (loading) {
            return <Skeleton className="h-10 w-full rounded-md" />;
        }

        return (
            <div className="relative">
                {label && (
                    <label htmlFor={id} className="block text-xs font-medium text-fontprimary">
                        {label}
                        {required && <span className="ml-1 text-red-500">*</span>}
                    </label>
                )}
                <input
                    {...props}
                    ref={ref}
                    id={id}
                    placeholder={placeholder}
                    onInput={handleInput}
                    disabled={disabled}
                    type={showPasswordToggle && type === "password" ? (showPassword ? "text" : "password") : type}
                    className={`mt-1 block w-full rounded-md border px-3 py-2 text-xs shadow-sm focus:border-accent-active focus:outline-none focus:ring-accent-active ${
                        error ? "border-red-400" : "border-accent-light"
                    } ${disabled ? "bg-primary-foreground text-accent disabled:cursor-not-allowed" : ""} ${
                        isSearch || (showPasswordToggle && type === "password") ? "pr-10" : ""
                    } `}
                />
                {isSearch && props.value && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 focus:outline-none"
                    >
                        <XMarkIcon className="h-4 w-4" />
                    </button>
                )}
                {showPasswordToggle && type === "password" && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(v => !v)}
                        className="absolute -right-2 top-5 flex items-center justify-center text-gray-400 hover:text-gray-600 focus:outline-none"
                        tabIndex={-1}
                    >
                        {showPassword ? <EyeIcon className="size-4" /> : <EyeSlashIcon className="size-4" />}
                    </button>
                )}
                {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            </div>
        );
    }
);

Input.displayName = "Input";

export default Input;
