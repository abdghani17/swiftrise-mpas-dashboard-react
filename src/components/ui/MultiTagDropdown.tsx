import { XMarkIcon } from "@heroicons/react/24/solid";
import React, { forwardRef, useEffect, useState } from "react";
import Button from "./Button";
import Comboboxes from "./ComboBoxes"; // Import comboboxes
import DropdownInput from "./Dropdown";
import Skeleton from "./Skeleton";

export interface SelectOption {
    value: string;
    label: string;
}

interface MultiSelectDropdownProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
    label?: string;
    options: SelectOption[];
    placeholder?: string;
    className?: string;
    loading?: boolean;
    error?: string;
    required?: boolean;
    isClearable?: boolean;
    isSelectableAll?: boolean;
    useCombobox?: boolean; // Props baru untuk switch ke comboboxes
    comboboxThreshold?: number; // Threshold otomatis switch ke combobox
    dropdownUsePortal?: boolean;
    // react-hook-form compatible props
    value?: string; // CSV string of selected values
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const MultiSelectDropdown = forwardRef<HTMLInputElement, MultiSelectDropdownProps>(
    (
        {
            label,
            options,
            placeholder = "Select...",
            className = "",
            loading,
            id,
            name,
            disabled,
            error,
            required,
            isClearable = false,
            isSelectableAll = false,
            useCombobox = false,
            comboboxThreshold = 10,
            dropdownUsePortal = false,
            value,
            onChange,
            ...props
        },
        ref
    ) => {
        // Parse selected values from CSV string
        const [selectedValues, setSelectedValues] = useState<string[]>([]);

        useEffect(() => {
            if (typeof value === "string") {
                const parsedValues = value ? value.split(",").filter(v => v.trim()) : [];
                setSelectedValues(parsedValues);
            }
        }, [value]);

        // Handle internal value change and sync with react-hook-form
        const handleValueChange = (newSelectedValues: string[]) => {
            setSelectedValues(newSelectedValues);

            if (onChange) {
                const csvValue = newSelectedValues.join(",");
                const syntheticEvent = {
                    target: {
                        name: name || id || "",
                        value: csvValue,
                        id: id || "",
                    },
                } as React.ChangeEvent<HTMLInputElement>;
                onChange(syntheticEvent);
            }
        };
        // Tentukan apakah menggunakan combobox berdasarkan threshold atau props
        const shouldUseCombobox = useCombobox || options.length > comboboxThreshold;

        const handleSelect = (event: React.ChangeEvent<HTMLSelectElement>) => {
            const selectedValue = event.target.value;
            if (selectedValue && !selectedValues.includes(selectedValue)) {
                handleValueChange([...selectedValues, selectedValue]);
            }
        };

        // Handler untuk combobox
        const handleComboboxSelect = (selectedOption: SelectOption | null) => {
            if (selectedOption && !selectedValues.includes(selectedOption.value)) {
                handleValueChange([...selectedValues, selectedOption.value]);
            }
        };

        const handleRemoveTag = (valueToRemove: string) => {
            const newSelectedValues = selectedValues.filter(value => value !== valueToRemove);
            handleValueChange(newSelectedValues);
        };

        const handleClearAll = () => {
            handleValueChange([]);
        };

        const handleSelectAll = () => {
            handleValueChange(options.map(opt => opt.value));
        };

        const availableOptions = options.filter(option => !selectedValues.includes(option.value));

        const selectedOptions = selectedValues.map(value => options.find(option => option.value === value)).filter(Boolean) as SelectOption[];

        const tagColors = [
            "bg-blue-100 text-blue-800",
            "bg-green-100 text-green-800",
            "bg-yellow-100 text-yellow-800",
            "bg-pink-100 text-pink-800",
            "bg-indigo-100 text-indigo-800",
            "bg-teal-100 text-teal-800",
            "bg-orange-100 text-orange-800",
        ];

        const getTagColor = (index: number) => {
            return tagColors[index % tagColors.length];
        };

        if (loading) {
            return (
                <div>
                    <Skeleton className="h-10 w-full rounded-md" />
                </div>
            );
        }

        return (
            <div className={className}>
                {label && (
                    <label htmlFor={id} className="mb-1 block text-xs font-medium text-fontprimary">
                        {label} {required && <span className="text-red-500">*</span>}
                    </label>
                )}
                <div
                    className={`rounded-md border p-2 ${
                        error ? "border-red-400" : disabled ? "border-gray-300 bg-gray-100" : "border-accent-light bg-white"
                    }`}
                >
                    {/* Input area - Dropdown atau Combobox */}
                    <div className="mb-2 flex items-center gap-2">
                        {availableOptions.length > 0 && !disabled && (
                            <div className="flex-1">
                                {shouldUseCombobox ? (
                                    <Comboboxes
                                        id={id || "multi-select-combobox"}
                                        name={name || "multi-select-combobox"}
                                        options={availableOptions}
                                        value={null} // Always null karena kita add, bukan select
                                        onChange={handleComboboxSelect}
                                        placeholder={placeholder}
                                        disabled={disabled}
                                        usePortal={dropdownUsePortal} // <--- Gunakan prop ini
                                        autoResetOnSelect={true}
                                    />
                                ) : (
                                    <DropdownInput
                                        id={id || "multi-select-dropdown"}
                                        name={name || "multi-select-dropdown"}
                                        value=""
                                        onChange={handleSelect}
                                        options={availableOptions}
                                        placeholder={placeholder}
                                        className="border-none text-xs"
                                        disabled={disabled}
                                        usePortal={dropdownUsePortal} // <--- Gunakan prop ini
                                    />
                                )}
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-1">
                            {isSelectableAll && !disabled && options.length > 0 && selectedValues.length < options.length && (
                                <Button type="button" variant="secondary" onClick={handleSelectAll} disabled={disabled} className="px-2 py-1 text-xs">
                                    Select All
                                </Button>
                            )}
                            {isClearable && !disabled && selectedValues.length > 0 && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={handleClearAll}
                                    className="border border-red-500 px-2 py-1 text-xs text-red-500 hover:border-red-400 hover:text-red-400"
                                    disabled={disabled}
                                >
                                    Clear
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Selected Tags */}
                    <div className={`flex min-h-[24px] flex-wrap items-center gap-2 ${disabled ? "opacity-60" : ""}`}>
                        {selectedOptions.map((option, idx) => (
                            <div
                                key={option.value}
                                className={`flex items-center justify-center rounded py-1 pl-2 pr-1 text-xs font-medium ${
                                    disabled ? "border border-gray-300 bg-gray-100 text-gray-400" : `${getTagColor(idx)} hover:bg-opacity-80`
                                }`}
                            >
                                <span className="max-w-32 truncate" title={option.label}>
                                    {option.label}
                                </span>
                                {!disabled && (
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveTag(option.value)}
                                        className="ml-1 text-red-500 hover:text-red-400 focus:outline-none"
                                        aria-label={`Remove ${option.label}`}
                                    >
                                        <XMarkIcon className="size-3" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Hidden input for react-hook-form */}
                    <input
                        {...props}
                        ref={ref}
                        type="hidden"
                        id={id}
                        name={name}
                        value={selectedValues.join(",")}
                        onChange={() => {}} // Controlled by our handlers
                    />
                </div>
                {error && <div className="mt-1 text-xs text-red-500">{error}</div>}
            </div>
        );
    }
);

MultiSelectDropdown.displayName = "MultiSelectDropdown";

export default MultiSelectDropdown;
