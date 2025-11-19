// components/textarea.tsx
import React from "react";
import Skeleton from "./Skeleton";

interface TextAreaInputProps {
    label?: string;
    id: string;
    name?: string;
    placeholder?: string;
    value?: string;
    maxLength?: number;
    minLength?: number;
    rows?: number; // custom row
    onChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
    error?: string;
    loading?: boolean;
    required?: boolean;
    disabled?: boolean;
}

const TextAreaInput = React.forwardRef<HTMLTextAreaElement, TextAreaInputProps>(
    ({ label, id, placeholder, maxLength, minLength, rows = 3, name, value, onChange, error, loading, required, disabled, ...props }, ref) => {
        if (loading) {
            return <Skeleton className="h-24 w-full rounded-md" />;
        }

        return (
            <div className="flex flex-col">
                <label htmlFor={id} className="mb-1 text-xs font-medium text-gray-700">
                    {label}
                    {required && <span className="ml-1 text-red-500">*</span>}
                </label>
                <textarea
                    {...props}
                    ref={ref}
                    id={id}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    maxLength={maxLength}
                    minLength={minLength}
                    disabled={disabled}
                    className={`rounded-md border px-3 py-2 text-xs shadow-sm focus:outline-none ${
                        error ? "border-red-500 focus:ring-red-500" : "border-gray-300"
                    } ${disabled ? "cursor-not-allowed bg-primary-foreground text-accent" : ""}`}
                    rows={rows}
                />
                {error && <span className="mt-1 text-xs text-red-600">{error}</span>}
            </div>
        );
    }
);

TextAreaInput.displayName = "TextAreaInput";

export default TextAreaInput;
