import React from "react";

interface RadioButtonProps extends React.InputHTMLAttributes<HTMLInputElement> {
    id: string;
    options: { value: string; label: string }[];
    name: string; // Nama grup radio
    label?: string; // Label untuk grup radio
    error?: string; // Pesan error
    loading?: boolean; // Menandakan loading state
    required?: boolean;
}

const RadioButton = React.forwardRef<HTMLInputElement, RadioButtonProps>(({ options, name, label, error, loading, required, ...props }, ref) => {
    if (loading) {
        return <div className="h-10 w-full animate-pulse rounded-md bg-gray-300" />;
    }

    return (
        <fieldset>
            {label && <legend className="text-xs font-medium text-fontprimary">{label}</legend>}
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                {options.map(option => (
                    <div key={option.value} className="flex items-center">
                        <input
                            {...props}
                            ref={options.indexOf(option) === 0 ? ref : undefined}
                            id={option.value}
                            name={name}
                            type="radio"
                            value={option.value}
                            className={`h-4 w-4 border-gray-300 text-accent-active focus:ring-accent-active ${error ? "border-red-400" : ""}`}
                        />
                        <label htmlFor={option.value} className="ml-3 block text-xs font-medium text-fontprimary">
                            {option.label}
                            {required && <span className="ml-1 text-red-500">*</span>}
                        </label>
                    </div>
                ))}
            </div>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </fieldset>
    );
});

export default RadioButton;
