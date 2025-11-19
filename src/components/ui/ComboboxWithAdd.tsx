import { CheckIcon, ChevronUpDownIcon, XMarkIcon } from "@heroicons/react/20/solid";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import Skeleton from "./Skeleton";

interface ComboboxOption {
    value: string;
    label: string;
}

interface ComboboxWithAddProps {
    id?: string;
    name?: string;
    label?: string;
    placeholder?: string;
    value: ComboboxOption | null;
    onChange: (selected: ComboboxOption | null) => void;
    options: ComboboxOption[];
    error?: string;
    loading?: boolean;
    disabled?: boolean;
    required?: boolean;
    allowClear?: boolean;

    // Add functionality props
    canAdd?: boolean;
    onAddClick?: (searchTerm: string) => void; // Callback ketika + diklik
    reloadKey?: string; // Key untuk trigger reload
    onReload?: () => void; // Callback untuk reload data

    // Additional props for form integration
    onBlur?: () => void;
    onFocus?: () => void;
}

const ComboboxWithAdd = forwardRef<HTMLInputElement, ComboboxWithAddProps>(
    (
        {
            id,
            name,
            label,
            placeholder = "Search or add item...",
            value,
            onChange,
            options,
            error,
            loading,
            disabled,
            required,
            allowClear = false,
            canAdd = false,
            onAddClick,
            reloadKey,
            onReload,
            onBlur,
            onFocus,
        },
        ref
    ) => {
        const [isOpen, setIsOpen] = useState(false);
        const [searchTerm, setSearchTerm] = useState("");
        const [filteredOptions, setFilteredOptions] = useState<ComboboxOption[]>(options);
        const [forceShowAll, setForceShowAll] = useState(false);
        const dropdownRef = useRef<HTMLDivElement>(null);
        const wrapperRef = useRef<HTMLDivElement>(null);

        // Update search term when value changes
        useEffect(() => {
            if (value?.label) {
                setSearchTerm(value.label);
            } else {
                setSearchTerm("");
            }
        }, [value]);

        // Update filtered options when search term or options change
        useEffect(() => {
            if (forceShowAll) {
                setFilteredOptions(options);
            } else if (searchTerm) {
                const filtered = options.filter(option => option.label.toLowerCase().includes(searchTerm.toLowerCase()));
                setFilteredOptions(filtered);
            } else {
                setFilteredOptions(options);
            }
        }, [searchTerm, options, forceShowAll]);

        // Close dropdown when clicking outside
        useEffect(() => {
            const handleClickOutside = (event: MouseEvent) => {
                const target = event.target as Node;

                if (!isOpen) return;

                const isClickInWrapper = wrapperRef.current?.contains(target);
                const isClickInDropdown = dropdownRef.current?.contains(target);

                if (!isClickInWrapper && !isClickInDropdown) {
                    setIsOpen(false);
                }
            };

            if (isOpen) {
                setTimeout(() => {
                    document.addEventListener("mousedown", handleClickOutside);
                }, 0);
            }

            return () => {
                document.removeEventListener("mousedown", handleClickOutside);
            };
        }, [isOpen]);

        // Handle input focus
        const handleInputFocus = () => {
            if (!disabled) {
                setIsOpen(true);
                setForceShowAll(false);
            }
        };

        // Handle option selection
        const handleOptionSelect = (option: ComboboxOption) => {
            onChange(option);
            setSearchTerm(option.label);
            setIsOpen(false);
            setForceShowAll(false);

            // Reload if needed
            if (reloadKey && onReload) {
                onReload();
            }
        }; // Handle input change
        const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const newValue = e.target.value;
            setSearchTerm(newValue);
            setIsOpen(true);
            setForceShowAll(false);

            if (!newValue) {
                onChange(null);
            }
        };

        // Handle clear
        const handleClear = () => {
            onChange(null);
            setSearchTerm("");
            setIsOpen(false);
            setForceShowAll(false);
        };

        // Handle add click
        const handleAddClickInternal = () => {
            if (!searchTerm.trim() || !onAddClick) return;

            setIsOpen(false);
            onAddClick(searchTerm.trim());
        };

        // Show create option when no matches found and search term exists
        const showCreateOption =
            canAdd &&
            searchTerm &&
            searchTerm.trim().length > 0 &&
            onAddClick &&
            !filteredOptions.some(option => option.label.toLowerCase().trim() === searchTerm.toLowerCase().trim());

        if (loading) {
            return <Skeleton className="h-10 w-full rounded-md" />;
        }

        return (
            <div ref={wrapperRef} className="relative w-full">
                {/* Label */}
                {label && (
                    <label htmlFor={id} className="block text-xs font-medium text-gray-700">
                        {label}
                        {required && <span className="ml-1 text-red-500">*</span>}
                    </label>
                )}

                <div className="relative">
                    {/* Input */}
                    <input
                        ref={ref}
                        autoComplete="off"
                        id={id}
                        name={name}
                        type="text"
                        className={`mt-1 block w-full rounded-md border px-2 py-2 text-xs shadow-sm focus:outline-none ${
                            error ? "border-red-400" : "border-accent-light focus:border-accent-active focus:ring-accent-active"
                        } ${disabled ? "bg-primary-foreground text-accent disabled:cursor-not-allowed" : ""} ${
                            allowClear && value ? "pr-16" : "pr-8"
                        }`}
                        placeholder={placeholder}
                        disabled={disabled}
                        value={searchTerm}
                        onChange={handleInputChange}
                        onFocus={() => {
                            handleInputFocus();
                            onFocus?.();
                        }}
                        onBlur={onBlur}
                        onClick={() => {
                            setIsOpen(true);
                            setForceShowAll(false);
                        }}
                    />

                    {/* Button container */}
                    <div className="absolute inset-y-0 right-0 flex items-center">
                        {/* Clear button */}
                        {allowClear && value && (
                            <button
                                type="button"
                                className="flex items-center px-1 hover:text-gray-600 focus:outline-none"
                                onClick={e => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleClear();
                                }}
                                tabIndex={-1}
                            >
                                <XMarkIcon className="h-4 w-4 text-gray-400" />
                            </button>
                        )}

                        {/* Dropdown toggle button */}
                        <button
                            type="button"
                            className="flex items-center px-2 hover:text-gray-600 focus:outline-none disabled:cursor-not-allowed"
                            onClick={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (disabled) return;
                                setIsOpen(prev => {
                                    const newIsOpen = !prev;
                                    if (newIsOpen) {
                                        setForceShowAll(true);
                                    }
                                    return newIsOpen;
                                });
                            }}
                            tabIndex={-1}
                            disabled={disabled}
                        >
                            <ChevronUpDownIcon className={`h-5 w-5 ${disabled ? "text-gray-300" : "text-gray-400"}`} />
                        </button>
                    </div>

                    {/* Dropdown */}
                    {isOpen && !disabled && (
                        <div className="absolute z-50 mt-1 w-full">
                            <div
                                ref={dropdownRef}
                                className="accent-scrollbar max-h-40 overflow-y-auto overflow-x-hidden rounded-md bg-primary text-xs shadow-lg ring-1 ring-fontprimary/5 focus:outline-none sm:max-h-60"
                                onClick={e => {
                                    e.stopPropagation();
                                }}
                            >
                                {/* Existing options */}
                                {filteredOptions.map(option => (
                                    <div
                                        key={`${option.value}-${option.label}`}
                                        className={`group relative cursor-pointer select-none py-2 pl-3 pr-9 hover:bg-accent-active hover:text-primary ${
                                            value?.value === option.value ? "font-semibold text-accent-active" : "text-fontprimary"
                                        }`}
                                        onClick={e => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handleOptionSelect(option);
                                        }}
                                        onMouseDown={e => {
                                            e.preventDefault();
                                        }}
                                    >
                                        <span className="block break-words" title={option.label}>
                                            {option.label}
                                        </span>
                                        {value?.value === option.value && (
                                            <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-accent-active group-hover:text-primary">
                                                <CheckIcon className="h-5 w-5 flex-shrink-0" />
                                            </span>
                                        )}
                                    </div>
                                ))}

                                {/* Create new option */}
                                {showCreateOption && (
                                    <div
                                        className="group relative cursor-pointer select-none border-t border-gray-200 py-2 pl-3 pr-9 text-blue-600 hover:bg-accent-active hover:text-primary"
                                        onClick={e => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handleAddClickInternal();
                                        }}
                                        onMouseDown={e => {
                                            e.preventDefault();
                                        }}
                                    >
                                        <span className="flex items-center break-words">
                                            <span className="mr-2 flex-shrink-0">+</span>
                                            <span className="break-words">Create "{searchTerm}"</span>
                                        </span>
                                    </div>
                                )}

                                {/* No results message */}
                                {filteredOptions.length === 0 && !showCreateOption && (
                                    <div className="py-2 pl-3 pr-9 text-fontprimary">No items found</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Error message */}
                {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            </div>
        );
    }
);

ComboboxWithAdd.displayName = "ComboboxWithAdd";

export default ComboboxWithAdd;
