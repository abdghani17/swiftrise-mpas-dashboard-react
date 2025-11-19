import { ChevronDownIcon } from "@heroicons/react/24/outline";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Skeleton from "./Skeleton";

interface DropdownInputProps {
    label?: string;
    id: string;
    name?: string;
    value?: string;
    onChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
    options: { value: string; label: string }[];
    error?: string;
    disabled?: boolean;
    loading?: boolean;
    placeholder?: string;
    required?: boolean;
    emptyLabel?: string;
    noEmptyOption?: boolean;
    defaultLabel?: string;
    className?: string;
    usePortal?: boolean;
    dropdownMaxHeight?: string;
    autoWidth?: boolean;
    minWidth?: string;
}

const DropdownInput = React.forwardRef<HTMLDivElement, DropdownInputProps>(
    (
        {
            label,
            id,
            name,
            value,
            onChange,
            disabled = false,
            options,
            error,
            required,
            placeholder,
            loading = false,
            emptyLabel,
            noEmptyOption = false,
            defaultLabel,
            className = "",
            usePortal = false,
            dropdownMaxHeight = "max-h-40 sm:max-h-60",
            autoWidth = false,
            minWidth = "min-w-32",
        },
        ref
    ) => {
        const [isOpen, setIsOpen] = useState(false);
        const [dropdownPosition, setDropdownPosition] = useState({
            top: 0,
            left: 0,
            width: 0,
        });
        const [dropdownDirection, setDropdownDirection] = useState<"down" | "up">("down"); // Tambah state untuk direction
        const [calculatedWidth, setCalculatedWidth] = useState<string>("");
        const [isMobile, setIsMobile] = useState(false);
        const wrapperRef = useRef<HTMLDivElement>(null);
        const dropdownRef = useRef<HTMLDivElement>(null);

        // Check if mobile
        useEffect(() => {
            const checkMobile = () => {
                setIsMobile(window.innerWidth < 640);
            };

            checkMobile();
            window.addEventListener("resize", checkMobile);

            return () => window.removeEventListener("resize", checkMobile);
        }, []);

        // Prepare options with empty option if needed
        const allOptions = React.useMemo(() => {
            const opts = [...options];
            if (!noEmptyOption) {
                opts.unshift({
                    value: "",
                    label: emptyLabel || `Select ${placeholder || "option"}`,
                });
            }
            return opts;
        }, [options, noEmptyOption, emptyLabel, placeholder]);

        // Calculate auto width based on longest option
        useEffect(() => {
            if (autoWidth && !isMobile) {
                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");

                if (context) {
                    context.font = '12px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

                    const allTexts = [placeholder || "Select option", emptyLabel || "Select option", ...allOptions.map(option => option.label)];

                    let maxWidth = 0;
                    allTexts.forEach(text => {
                        const width = context.measureText(text).width;
                        if (width > maxWidth) {
                            maxWidth = width;
                        }
                    });

                    const totalWidth = Math.max(maxWidth + 64, 128);
                    const maxAllowedWidth = Math.min(totalWidth, window.innerWidth - 64);

                    setCalculatedWidth(`${maxAllowedWidth}px`);
                }
            } else {
                setCalculatedWidth("");
            }
        }, [allOptions, placeholder, emptyLabel, autoWidth, isMobile]);

        // Get selected option
        const selectedOption = allOptions.find(option => option.value === value) || null;

        // Calculate dropdown position and direction - DIPERBAIKI
        useEffect(() => {
            if (isOpen && wrapperRef.current) {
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

                        if (usePortal) {
                            setDropdownPosition({
                                top: topPosition,
                                left: rect.left,
                                width: autoWidth && calculatedWidth && !isMobile ? parseFloat(calculatedWidth) : rect.width,
                            });
                        }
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

        // Click outside handler - DIPERBAIKI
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
                // Add small delay to prevent immediate close
                setTimeout(() => {
                    document.addEventListener("mousedown", handleClickOutside);
                }, 0);
            }

            return () => {
                document.removeEventListener("mousedown", handleClickOutside);
            };
        }, [isOpen]);

        const handleSelect = (option: { value: string; label: string }) => {
            const syntheticEvent = {
                target: {
                    name,
                    value: option.value,
                },
            } as React.ChangeEvent<HTMLSelectElement>;

            onChange?.(syntheticEvent);
            setIsOpen(false);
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
            if (!isOpen || allOptions.length === 0) return null;

            const dropdownContent = (
                <div
                    ref={dropdownRef}
                    className={`${dropdownMaxHeight} accent-scrollbar overflow-y-auto overflow-x-hidden rounded-md border border-gray-200 bg-white text-xs shadow-lg focus:outline-none`}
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
                    {allOptions.map(option => (
                        <div
                            key={`${option.value}-${option.label}`}
                            className={`group relative cursor-pointer select-none py-2 pl-3 pr-9 transition-colors hover:bg-accent-active hover:text-white ${
                                value === option.value ? "bg-accent-active font-semibold text-white" : "text-fontprimary"
                            } ${option.value === "" ? "border-b border-gray-200 text-gray-500" : ""}`}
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
            <div ref={ref} className={`relative ${className} ${getWidthClass()}`} style={componentStyle}>
                {label && (
                    <label htmlFor={id} className="block text-xs font-medium text-fontprimary">
                        {label}
                        {required && <span className="ml-1 text-red-500">*</span>}
                    </label>
                )}
                <div className="relative">
                    <div
                        className={`block w-full cursor-pointer rounded-md border px-2 py-2 pr-8 text-xs shadow-sm focus:outline-none ${
                            label ? "mt-1" : "mt-0"
                        } ${error ? "border-red-400 focus:border-red-500" : "border-accent-light hover:border-accent-active"} ${
                            disabled ? "cursor-not-allowed bg-primary-foreground text-accent" : "bg-white"
                        } ${isOpen ? "border-accent-active" : ""}`}
                        onClick={() => {
                            if (!disabled) {
                                setIsOpen(!isOpen);
                            }
                        }}
                        role="button"
                        tabIndex={disabled ? -1 : 0}
                        onKeyDown={e => {
                            if (!disabled && (e.key === "Enter" || e.key === " ")) {
                                e.preventDefault();
                                setIsOpen(!isOpen);
                            }
                        }}
                    >
                        <span className={`block ${!selectedOption || selectedOption.value === "" ? "text-gray-500" : "text-fontprimary"}`}>
                            {selectedOption?.label || (noEmptyOption && defaultLabel ? defaultLabel : `Select ${placeholder || "option"}`)}
                        </span>
                    </div>

                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                        <ChevronDownIcon className={`size-4 ${disabled ? "text-gray-300" : "text-gray-400"}`} />
                    </div>

                    <select id={id} name={name} value={value} onChange={onChange} className="sr-only" tabIndex={-1} disabled={disabled}>
                        {allOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    {renderDropdown()}
                </div>
                {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            </div>
        );
    }
);

DropdownInput.displayName = "DropdownInput";

export default DropdownInput;
