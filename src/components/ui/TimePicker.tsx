import { ChevronDownIcon, ChevronUpIcon, ClockIcon } from "@heroicons/react/24/outline";
import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Skeleton from "./Skeleton";

interface TimePickerInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
    label?: string;
    error?: string;
    id: string;
    loading?: boolean;
    required?: boolean;
    disabled?: boolean;
    usePortal?: boolean;
    className?: string;
    format24?: boolean; // true for 24hr, false for 12hr with AM/PM
    // react-hook-form compatible props
    value?: string;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const TimePickerInput = React.forwardRef<HTMLInputElement, TimePickerInputProps>(
    ({ label, id, error, loading, required, disabled, value, onChange, usePortal = false, className = "", format24 = true, name, ...props }, ref) => {
        const [isOpen, setIsOpen] = useState(false);
        const [inputValue, setInputValue] = useState("");
        const [selectedTime, setSelectedTime] = useState<{ hour: number; minute: number; period?: "AM" | "PM" } | null>(null);
        const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
        const [dropdownDirection, setDropdownDirection] = useState<"down" | "up">("down");

        const wrapperRef = useRef<HTMLDivElement>(null);
        const timePickerRef = useRef<HTMLDivElement>(null);
        const inputRef = useRef<HTMLInputElement>(null);

        // Parse time dari berbagai format
        const parseTime = React.useCallback(
            (timeString: string): { hour: number; minute: number; period?: "AM" | "PM" } | null => {
                if (!timeString) return null;

                // Handle format HH:mm (24 hour)
                if (timeString.includes(":")) {
                    const [hourStr, minuteStr] = timeString.split(":");
                    const hour = parseInt(hourStr);
                    const minute = parseInt(minuteStr);

                    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
                        if (format24) {
                            return { hour, minute };
                        } else {
                            // Convert to 12 hour format
                            const period = hour >= 12 ? "PM" : "AM";
                            const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                            return { hour: displayHour, minute, period };
                        }
                    }
                }

                return null;
            },
            [format24]
        );

        // Format time untuk display
        const formatDisplayTime = React.useCallback(
            (time: { hour: number; minute: number; period?: "AM" | "PM" } | null) => {
                if (!time) return "";

                const hourStr = String(time.hour).padStart(2, "0");
                const minuteStr = String(time.minute).padStart(2, "0");

                if (format24) {
                    return `${hourStr}:${minuteStr}`;
                } else {
                    return `${hourStr}:${minuteStr} ${time.period}`;
                }
            },
            [format24]
        );

        // Format time untuk value (selalu HH:mm 24 hour format)
        const formatValueTime = (time: { hour: number; minute: number; period?: "AM" | "PM" }) => {
            let hour = time.hour;

            if (!format24 && time.period) {
                if (time.period === "PM" && hour !== 12) {
                    hour += 12;
                } else if (time.period === "AM" && hour === 12) {
                    hour = 0;
                }
            }

            const hourStr = String(hour).padStart(2, "0");
            const minuteStr = String(time.minute).padStart(2, "0");
            return `${hourStr}:${minuteStr}`;
        };

        // Format input dengan auto-correction
        const formatInputValue = (inputStr: string): string => {
            // Hapus semua karakter non-digit
            const digits = inputStr.replace(/\D/g, "");

            // Batasi maksimal 4 digit (HHMM)
            const limitedDigits = digits.slice(0, 4);

            let formattedValue = "";

            if (limitedDigits.length >= 3) {
                // Format: HH:MM
                let hour = limitedDigits.slice(0, 2);
                let minute = limitedDigits.slice(2, 4);

                // Validasi hour
                const hourInt = parseInt(hour);
                if (format24) {
                    if (hourInt > 23) hour = "23";
                } else {
                    if (hourInt > 12) hour = "12";
                    if (hourInt < 1 && hour.length === 2) hour = "01";
                }

                // Validasi minute
                const minuteInt = parseInt(minute);
                if (minuteInt > 59) minute = "59";

                formattedValue = `${hour}:${minute}`;
            } else if (limitedDigits.length >= 1) {
                // Format: HH
                let hour = limitedDigits.slice(0, 2);
                const hourInt = parseInt(hour);

                if (hour.length === 2) {
                    if (format24) {
                        if (hourInt > 23) hour = "23";
                    } else {
                        if (hourInt > 12) hour = "12";
                        if (hourInt < 1) hour = "01";
                    }
                }

                formattedValue = hour;
            } else {
                formattedValue = limitedDigits;
            }

            return formattedValue;
        };

        // Validate time input
        const validateTimeInput = (inputStr: string): { hour: number; minute: number; period?: "AM" | "PM" } | null => {
            if (inputStr.length !== 5) return null; // Must be HH:MM format

            const [hourStr, minuteStr] = inputStr.split(":");
            const hour = parseInt(hourStr);
            const minute = parseInt(minuteStr);

            if (format24) {
                if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
                    return { hour, minute };
                }
            } else {
                if (hour >= 1 && hour <= 12 && minute >= 0 && minute <= 59) {
                    // Default to AM for 12-hour format
                    return { hour, minute, period: "AM" };
                }
            }

            return null;
        };

        // Sync dengan value prop
        useEffect(() => {
            if (value) {
                const parsedTime = parseTime(value as string);
                if (parsedTime) {
                    setSelectedTime(parsedTime);
                    setInputValue(formatDisplayTime(parsedTime));
                }
            } else {
                setSelectedTime(null);
                setInputValue("");
            }
        }, [value, format24, formatDisplayTime, parseTime]);

        // Position calculation (sama seperti datepicker)
        useEffect(() => {
            if (isOpen && wrapperRef.current) {
                const updatePosition = () => {
                    if (!wrapperRef.current) return;

                    const rect = wrapperRef.current.getBoundingClientRect();
                    const viewportHeight = window.innerHeight;
                    const viewportWidth = window.innerWidth;
                    const dropdownHeight = format24 ? 200 : 250;
                    const dropdownWidth = 200;

                    const spaceBelow = viewportHeight - rect.bottom;
                    const spaceAbove = rect.top;
                    const spaceRight = viewportWidth - rect.left;

                    let direction: "up" | "down" = "down";
                    let topPosition = rect.bottom + 4;

                    if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
                        direction = "up";
                        topPosition = rect.top - dropdownHeight - 4;
                    } else if (spaceBelow < dropdownHeight && spaceAbove < dropdownHeight) {
                        direction = spaceAbove > spaceBelow ? "up" : "down";
                        topPosition = direction === "up" ? rect.top - dropdownHeight - 4 : rect.bottom + 4;
                    }

                    setDropdownDirection(direction);

                    if (usePortal) {
                        let leftPosition = rect.left;
                        if (spaceRight < dropdownWidth) {
                            leftPosition = Math.max(8, rect.right - dropdownWidth);
                        }

                        setDropdownPosition({
                            top: Math.max(8, topPosition),
                            left: Math.max(8, leftPosition),
                            width: dropdownWidth,
                        });
                    }
                };

                updatePosition();

                if (usePortal) {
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
            }
        }, [isOpen, usePortal, format24]);

        // Click outside handler
        useEffect(() => {
            const handleClickOutside = (event: MouseEvent) => {
                const target = event.target as Node;

                if (!isOpen) return;

                const isClickInWrapper = wrapperRef.current?.contains(target);
                const isClickInTimePicker = timePickerRef.current?.contains(target);

                if (!isClickInWrapper && !isClickInTimePicker) {
                    setIsOpen(false);
                }
            };

            if (isOpen) {
                setTimeout(() => {
                    document.addEventListener("mousedown", handleClickOutside);
                }, 0);

                return () => {
                    document.removeEventListener("mousedown", handleClickOutside);
                };
            }
        }, [isOpen]);

        // Handle input change
        const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const rawValue = e.target.value;
            const formattedValue = formatInputValue(rawValue);

            setInputValue(formattedValue);

            // Validate dan update jika format lengkap
            if (formattedValue.length === 5) {
                const validTime = validateTimeInput(formattedValue);
                if (validTime) {
                    setSelectedTime(validTime);

                    const syntheticEvent = {
                        target: {
                            name: name || id,
                            value: formatValueTime(validTime),
                            id: id,
                        },
                    } as React.ChangeEvent<HTMLInputElement>;

                    onChange?.(syntheticEvent);
                }
            } else if (formattedValue === "") {
                setSelectedTime(null);
                const syntheticEvent = {
                    target: {
                        name: name || id,
                        value: "",
                        id: id,
                    },
                } as React.ChangeEvent<HTMLInputElement>;
                onChange?.(syntheticEvent);
            }
        };

        // Handle time selection from picker - TANPA auto close
        const handleTimeChange = (time: { hour: number; minute: number; period?: "AM" | "PM" }) => {
            setSelectedTime(time);
            setInputValue(formatDisplayTime(time));

            const syntheticEvent = {
                target: {
                    name: name || id,
                    value: formatValueTime(time),
                    id: id,
                },
            } as React.ChangeEvent<HTMLInputElement>;

            onChange?.(syntheticEvent);
            // HAPUS setIsOpen(false) agar tidak auto close
        };

        // Handle time selection dengan auto close (untuk tombol Now)
        const handleTimeSelect = (time: { hour: number; minute: number; period?: "AM" | "PM" }) => {
            setSelectedTime(time);
            setInputValue(formatDisplayTime(time));

            const syntheticEvent = {
                target: {
                    name: name || id,
                    value: formatValueTime(time),
                    id: id,
                },
            } as React.ChangeEvent<HTMLInputElement>;

            onChange?.(syntheticEvent);
            setIsOpen(false); // Auto close hanya untuk tombol Now
        };

        // Clear time
        const clearTime = () => {
            setSelectedTime(null);
            setInputValue("");

            const syntheticEvent = {
                target: {
                    name: name || id,
                    value: "",
                    id: id,
                },
            } as React.ChangeEvent<HTMLInputElement>;

            onChange?.(syntheticEvent);
            inputRef.current?.focus();
        };

        // Set current time
        const setCurrentTime = () => {
            const now = new Date();
            const hour = now.getHours();
            const minute = now.getMinutes();

            if (format24) {
                handleTimeSelect({ hour, minute });
            } else {
                const period = hour >= 12 ? "PM" : "AM";
                const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                handleTimeSelect({ hour: displayHour, minute, period });
            }
        };

        if (loading) {
            return <Skeleton className="h-10 w-full rounded-md" />;
        }

        const renderTimePicker = () => {
            if (!isOpen) return null;

            const currentTime = selectedTime || {
                hour: format24 ? 12 : 12,
                minute: 0,
                period: format24 ? undefined : "AM",
            };

            const timePickerContent = (
                <motion.div
                    ref={timePickerRef}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="rounded-md border border-gray-300 bg-white p-4 shadow-lg"
                    style={
                        usePortal
                            ? {
                                  position: "fixed",
                                  top: `${dropdownPosition.top}px`,
                                  left: `${dropdownPosition.left}px`,
                                  width: `${dropdownPosition.width}px`,
                                  zIndex: 9999,
                              }
                            : {
                                  position: "absolute",
                                  ...(dropdownDirection === "up" ? { bottom: "100%", marginBottom: "4px" } : { top: "100%", marginTop: "4px" }),
                                  left: 0,
                                  right: 0,
                                  width: "200px",
                                  zIndex: 50,
                              }
                    }
                    onClick={e => e.stopPropagation()}
                >
                    {/* Time Display */}
                    <div className="mb-4 text-center">
                        <span className="text-lg font-semibold text-gray-900">{formatDisplayTime(currentTime)}</span>
                    </div>

                    {/* Time Controls */}
                    <div className="mb-4 flex items-center justify-center gap-2">
                        {/* Hour Control */}
                        <div className="flex flex-col items-center">
                            <button
                                type="button"
                                onClick={() => {
                                    const maxHour = format24 ? 23 : 12;
                                    const minHour = format24 ? 0 : 1;
                                    const newHour = currentTime.hour === maxHour ? minHour : currentTime.hour + 1;
                                    handleTimeChange({ ...currentTime, hour: newHour }); // Gunakan handleTimeChange
                                }}
                                className="rounded p-1 transition-colors hover:bg-gray-100"
                            >
                                <ChevronUpIcon className="h-4 w-4 text-gray-600" />
                            </button>

                            <span className="w-8 text-center font-mono text-xl">{String(currentTime.hour).padStart(2, "0")}</span>

                            <button
                                type="button"
                                onClick={() => {
                                    const maxHour = format24 ? 23 : 12;
                                    const minHour = format24 ? 0 : 1;
                                    const newHour = currentTime.hour === minHour ? maxHour : currentTime.hour - 1;
                                    handleTimeChange({ ...currentTime, hour: newHour }); // Gunakan handleTimeChange
                                }}
                                className="rounded p-1 transition-colors hover:bg-gray-100"
                            >
                                <ChevronDownIcon className="h-4 w-4 text-gray-600" />
                            </button>
                        </div>

                        <span className="font-mono text-xl">:</span>

                        {/* Minute Control */}
                        <div className="flex flex-col items-center">
                            <button
                                type="button"
                                onClick={() => {
                                    const newMinute = currentTime.minute === 59 ? 0 : currentTime.minute + 1;
                                    handleTimeChange({ ...currentTime, minute: newMinute }); // Gunakan handleTimeChange
                                }}
                                className="rounded p-1 transition-colors hover:bg-gray-100"
                            >
                                <ChevronUpIcon className="h-4 w-4 text-gray-600" />
                            </button>

                            <span className="w-8 text-center font-mono text-xl">{String(currentTime.minute).padStart(2, "0")}</span>

                            <button
                                type="button"
                                onClick={() => {
                                    const newMinute = currentTime.minute === 0 ? 59 : currentTime.minute - 1;
                                    handleTimeChange({ ...currentTime, minute: newMinute }); // Gunakan handleTimeChange
                                }}
                                className="rounded p-1 transition-colors hover:bg-gray-100"
                            >
                                <ChevronDownIcon className="h-4 w-4 text-gray-600" />
                            </button>
                        </div>

                        {/* AM/PM Control for 12-hour format */}
                        {!format24 && (
                            <>
                                <div className="w-2"></div>
                                <div className="flex flex-col items-center">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newPeriod = currentTime.period === "AM" ? "PM" : "AM";
                                            handleTimeChange({ ...currentTime, period: newPeriod }); // Gunakan handleTimeChange
                                        }}
                                        className="rounded p-1 transition-colors hover:bg-gray-100"
                                    >
                                        <ChevronUpIcon className="h-4 w-4 text-gray-600" />
                                    </button>

                                    <span className="w-8 text-center text-sm font-medium">{currentTime.period}</span>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newPeriod = currentTime.period === "AM" ? "PM" : "AM";
                                            handleTimeChange({ ...currentTime, period: newPeriod }); // Gunakan handleTimeChange
                                        }}
                                        className="rounded p-1 transition-colors hover:bg-gray-100"
                                    >
                                        <ChevronDownIcon className="h-4 w-4 text-gray-600" />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Footer actions */}
                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => setCurrentTime()} // Ini tetap pakai setCurrentTime yang auto close
                            className="rounded px-3 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800"
                        >
                            Now
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                clearTime();
                                setIsOpen(false);
                            }}
                            className="rounded px-3 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
                        >
                            Clear
                        </button>
                    </div>

                    {/* Tambahkan tombol Done/Close */}
                    <div className="mt-2 border-t border-gray-200 pt-2">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="w-full rounded bg-gray-50 px-3 py-1 text-xs text-gray-700 transition-colors hover:bg-gray-100"
                        >
                            Done
                        </button>
                    </div>
                </motion.div>
            );

            if (usePortal) {
                return createPortal(timePickerContent, document.body);
            }

            return timePickerContent;
        };

        return (
            <div ref={wrapperRef} className={`relative ${className}`}>
                {label && (
                    <label htmlFor={id} className="block text-xs font-medium text-fontprimary">
                        {label}
                        {required && <span className="ml-1 text-red-500">*</span>}
                    </label>
                )}

                <div className="relative mt-1">
                    <input
                        {...props}
                        ref={ref || inputRef}
                        id={id}
                        name={name}
                        type="text"
                        value={inputValue}
                        onChange={handleInputChange}
                        disabled={disabled}
                        placeholder={format24 ? "--:--" : "--:-- AM/PM"}
                        maxLength={format24 ? 5 : 8}
                        className={`block w-full rounded-md border px-3 py-2 text-xs shadow-sm transition-colors ${
                            disabled
                                ? "cursor-not-allowed border-gray-200 bg-primary-foreground text-accent"
                                : "border-accent-light bg-white hover:border-accent-active focus:border-accent-active focus:outline-none focus:ring-accent-active"
                        } ${error ? "border-red-400" : ""} ${isOpen ? "border-accent-active ring-1 ring-accent-active" : ""} pr-10`}
                    />

                    {/* Clock button */}
                    <button
                        type="button"
                        onClick={e => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (!disabled) {
                                setIsOpen(!isOpen);
                            }
                        }}
                        disabled={disabled}
                        className="absolute inset-y-0 right-0 flex items-center rounded-r-md pr-3 transition-colors focus:outline-none"
                    >
                        <ClockIcon className={`h-4 w-4 ${disabled ? "text-gray-300" : "text-gray-400"}`} />
                    </button>

                    <AnimatePresence>{renderTimePicker()}</AnimatePresence>
                </div>

                {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            </div>
        );
    }
);

TimePickerInput.displayName = "TimePickerInput";

export default TimePickerInput;
