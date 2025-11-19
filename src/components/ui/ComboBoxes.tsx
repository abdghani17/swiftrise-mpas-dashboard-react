import { CheckIcon, ChevronUpDownIcon, XMarkIcon } from "@heroicons/react/20/solid";
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Skeleton from "./Skeleton";

export interface ComboboxOptionType {
    value: string;
    label: string;
}

interface ComboboxProps {
    label?: string;
    id: string;
    name: string;
    value: ComboboxOptionType | null;
    onChange: (value: ComboboxOptionType | null) => void;
    options: ComboboxOptionType[];
    placeholder?: string;
    error?: string;
    disabled?: boolean;
    loading?: boolean;
    required?: boolean;
    dropdownMaxHeight?: string;
    // Filter-specific props
    isFilter?: boolean;
    emptyLabel?: string;
    allowClear?: boolean;
    className?: string;
    autoWidth?: boolean;
    minWidth?: string;
    usePortal?: boolean;
    autoResetOnSelect?: boolean; // <--- Tambahkan prop ini
}

// <--- Gunakan forwardRef dan tambahkan ref methods
const Combobox = forwardRef<{ resetQuery: () => void }, ComboboxProps>(
    (
        {
            label,
            id,
            name,
            value,
            onChange,
            options,
            placeholder = "Select an option",
            error,
            disabled = false,
            required,
            loading = false,
            dropdownMaxHeight = "max-h-40 sm:max-h-60",
            // Filter props
            isFilter = false,
            emptyLabel = "All options",
            allowClear = false,
            className = "",
            autoWidth = false,
            minWidth = "min-w-32",
            usePortal = false,
            autoResetOnSelect = false, // <--- Default false
        },
        ref
    ) => {
        const [query, setQuery] = useState("");
        const [isOpen, setIsOpen] = useState(false);
        const [calculatedWidth, setCalculatedWidth] = useState<string>("");
        const [isMobile, setIsMobile] = useState(false);
        const [dropdownPosition, setDropdownPosition] = useState({
            top: 0,
            left: 0,
            width: 0,
        });
        const [dropdownDirection, setDropdownDirection] = useState<"down" | "up">("down");
        const wrapperRef = useRef<HTMLDivElement>(null);
        const inputRef = useRef<HTMLInputElement>(null);
        const dropdownRef = useRef<HTMLDivElement>(null);
        const [forceShowAll, setForceShowAll] = useState(false);

        // <--- Expose resetQuery method via ref
        useImperativeHandle(ref, () => ({
            resetQuery: () => {
                setQuery("");
                setIsOpen(false);
                setForceShowAll(false);
            },
        }));

        // For filter mode, add empty option at the beginning
        const allOptions = React.useMemo(
            () => (isFilter ? [{ value: "", label: emptyLabel }, ...options] : options),
            [isFilter, emptyLabel, options]
        );

        const filteredOptions = React.useMemo(() => {
            if (forceShowAll) {
                return allOptions;
            }

            if (query === "") {
                return allOptions;
            }
            return allOptions.filter(option => option.label.toLowerCase().includes(query.toLowerCase()));
        }, [allOptions, query, forceShowAll]);

        // Check if mobile
        useEffect(() => {
            const checkMobile = () => {
                setIsMobile(window.innerWidth < 640);
            };

            checkMobile();
            window.addEventListener("resize", checkMobile);

            return () => window.removeEventListener("resize", checkMobile);
        }, []);

        // Calculate dropdown position and direction for portal
        useEffect(() => {
            if (isOpen && usePortal && wrapperRef.current) {
                const updatePosition = () => {
                    if (wrapperRef.current) {
                        const rect = wrapperRef.current.getBoundingClientRect();
                        const viewportHeight = window.innerHeight;
                        const dropdownHeight = 240; // Estimasi tinggi dropdown (max-height)

                        // Hitung ruang yang tersedia di bawah dan di atas
                        const spaceBelow = viewportHeight - rect.bottom;
                        const spaceAbove = rect.top;

                        // Tentukan arah dropdown berdasarkan ruang yang tersedia
                        let direction: "up" | "down" = "down";
                        let topPosition = rect.bottom + 4;

                        // Jika ruang di bawah tidak cukup, tapi ruang di atas cukup
                        if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
                            direction = "up";
                            topPosition = rect.top - dropdownHeight - 4;
                        }
                        // Jika keduanya tidak cukup, pilih yang lebih besar
                        else if (spaceBelow < dropdownHeight && spaceAbove < dropdownHeight) {
                            direction = spaceAbove > spaceBelow ? "up" : "down";
                            topPosition = direction === "up" ? rect.top - dropdownHeight - 4 : rect.bottom + 4;
                        }

                        setDropdownDirection(direction);

                        setDropdownPosition({
                            top: topPosition,
                            left: rect.left,
                            width: autoWidth && calculatedWidth && !isMobile ? parseFloat(calculatedWidth) : rect.width,
                        });
                    }
                };

                updatePosition();

                const handleScroll = () => updatePosition();
                const handleResize = () => updatePosition();

                window.addEventListener("scroll", handleScroll, true);
                window.addEventListener("resize", handleResize);
                document.addEventListener("scroll", handleScroll, true);

                return () => {
                    window.removeEventListener("scroll", handleScroll, true);
                    window.removeEventListener("resize", handleResize);
                    document.removeEventListener("scroll", handleScroll, true);
                };
            }
        }, [isOpen, usePortal, autoWidth, calculatedWidth, isMobile]);

        // Tambahkan useEffect untuk non-portal dropdown direction
        useEffect(() => {
            if (isOpen && !usePortal && wrapperRef.current) {
                const updateDirection = () => {
                    if (wrapperRef.current) {
                        const rect = wrapperRef.current.getBoundingClientRect();
                        const viewportHeight = window.innerHeight;
                        const dropdownHeight = 240;

                        const spaceBelow = viewportHeight - rect.bottom;
                        const spaceAbove = rect.top;

                        let direction: "up" | "down" = "down";

                        if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
                            direction = "up";
                        } else if (spaceBelow < dropdownHeight && spaceAbove < dropdownHeight) {
                            direction = spaceAbove > spaceBelow ? "up" : "down";
                        }

                        setDropdownDirection(direction);
                    }
                };

                updateDirection();

                const handleScroll = () => updateDirection();
                const handleResize = () => updateDirection();

                window.addEventListener("scroll", handleScroll, true);
                window.addEventListener("resize", handleResize);

                return () => {
                    window.removeEventListener("scroll", handleScroll, true);
                    window.removeEventListener("resize", handleResize);
                };
            }
        }, [isOpen, usePortal]);

        // Calculate auto width based on longest option
        useEffect(() => {
            if (autoWidth && !isMobile) {
                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");

                if (context) {
                    context.font = "12px system-ui, -apple-system, sans-serif";

                    const allTexts = [placeholder, emptyLabel, ...allOptions.map(option => option.label)];

                    let maxWidth = 0;
                    allTexts.forEach(text => {
                        const width = context.measureText(text).width;
                        if (width > maxWidth) {
                            maxWidth = width;
                        }
                    });

                    const totalWidth = Math.max(maxWidth + 48, 128);
                    const maxAllowedWidth = Math.min(totalWidth, window.innerWidth - 64);

                    setCalculatedWidth(`${maxAllowedWidth}px`);
                }
            } else {
                setCalculatedWidth("");
            }
        }, [options, placeholder, emptyLabel, autoWidth, allOptions, isMobile]);

        // Click outside handler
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

        useEffect(() => {
            if (value?.label) {
                setQuery(value.label);
            } else {
                setQuery("");
            }
        }, [value]);

        // <--- Updated handleSelect dengan auto reset
        const handleSelect = (option: ComboboxOptionType) => {
            onChange(option);

            if (autoResetOnSelect) {
                // Reset untuk MultiSelectDropdown
                setQuery("");
                setIsOpen(false);
                setForceShowAll(false);
            } else {
                // Behavior normal untuk single select
                setQuery(option.label);
                setIsOpen(false);
                setForceShowAll(false);
            }
        };

        const handleClear = () => {
            onChange(null);
            setQuery("");
            setIsOpen(false);
            setForceShowAll(false);
        };

        if (loading) {
            return <Skeleton className="h-10 w-full rounded-md" />;
        }

        // Dynamic width class - responsive
        const getWidthClass = () => {
            if (isMobile || !autoWidth) {
                return "w-full";
            }
            return calculatedWidth ? "" : minWidth;
        };

        // Dynamic styles
        const componentStyle = autoWidth && calculatedWidth && !isMobile ? { width: calculatedWidth } : {};

        // Render dropdown
        const renderDropdown = () => {
            if (!isOpen || filteredOptions.length === 0) return null;

            const dropdownContent = (
                <div
                    ref={dropdownRef}
                    className={`${dropdownMaxHeight} accent-scrollbar overflow-y-auto overflow-x-hidden rounded-md bg-primary text-xs shadow-lg ring-1 ring-fontprimary/5 focus:outline-none`}
                    style={
                        usePortal
                            ? {
                                  position: "fixed",
                                  top: `${dropdownPosition.top}px`,
                                  left: `${dropdownPosition.left}px`,
                                  width: `${dropdownPosition.width}px`,
                                  zIndex: 9999,
                                  maxHeight: "240px",
                              }
                            : {
                                  position: "absolute",
                                  // Gunakan direction untuk menentukan posisi
                                  ...(dropdownDirection === "up" ? { bottom: "100%", marginBottom: "4px" } : { top: "100%", marginTop: "4px" }),
                                  left: 0,
                                  right: autoWidth && calculatedWidth && !isMobile ? "auto" : 0,
                                  width: autoWidth && calculatedWidth && !isMobile ? calculatedWidth : "auto",
                                  zIndex: 50,
                              }
                    }
                    onClick={e => {
                        e.stopPropagation();
                    }}
                >
                    {filteredOptions.map(option => (
                        <div
                            key={`${option.value}-${option.label}`}
                            className={`group relative cursor-pointer select-none py-2 pl-3 pr-9 hover:bg-accent-active hover:text-primary ${
                                value?.value === option.value ? "font-semibold text-accent-active" : "text-fontprimary"
                            } ${option.value === "" && isFilter ? "border-b border-gray-200" : ""}`}
                            onClick={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleSelect(option);
                            }}
                            onMouseDown={e => {
                                e.preventDefault();
                            }}
                            style={{
                                userSelect: "none",
                                pointerEvents: "auto",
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
                </div>
            );

            if (usePortal) {
                return createPortal(dropdownContent, document.body);
            }

            return dropdownContent;
        };

        return (
            <div ref={wrapperRef} className={`relative ${className} ${getWidthClass()}`} style={componentStyle}>
                {label && !isFilter && (
                    <label htmlFor={id} className="block text-xs font-medium text-gray-700">
                        {label}
                        {required && <span className="ml-1 text-red-500">*</span>}
                    </label>
                )}
                <div className="relative">
                    <input
                        ref={inputRef}
                        autoComplete="off"
                        id={id}
                        name={name}
                        type="text"
                        className={`block w-full rounded-md border px-2 py-2 text-xs shadow-sm focus:outline-none ${isFilter ? "mt-0" : "mt-1"} ${
                            error ? "border-red-400" : "border-accent-light focus:border-accent-active focus:ring-accent-active"
                        } ${
                            disabled ? "bg-primary-foreground text-accent disabled:cursor-not-allowed" : ""
                        } ${allowClear && value ? "pr-16" : "pr-8"}`}
                        placeholder={placeholder}
                        disabled={disabled}
                        value={query}
                        onChange={e => {
                            setQuery(e.target.value);
                            setIsOpen(true);
                            setForceShowAll(false);
                            if (e.target.value === "") onChange(null);
                        }}
                        onClick={() => {
                            setIsOpen(true);
                            setForceShowAll(false);
                        }}
                        onFocus={() => {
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

                    {/* Render dropdown */}
                    {renderDropdown()}
                </div>
                {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            </div>
        );
    }
);

Combobox.displayName = "Combobox";

export default Combobox;
