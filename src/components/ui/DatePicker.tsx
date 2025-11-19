import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Skeleton from "./Skeleton";

interface DatePickerInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
    label?: string;
    error?: string;
    id: string;
    loading?: boolean;
    required?: boolean;
    disabled?: boolean;
    defaultMonth?: number; // 0-11
    defaultYear?: number;
    usePortal?: boolean;
    className?: string;
    value?: Date | null | string;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const DatePickerInput = React.forwardRef<HTMLInputElement, DatePickerInputProps>(
    (
        { label, id, error, loading, required, disabled, defaultMonth, defaultYear, value, onChange, usePortal = false, className = "", ...props },
        ref
    ) => {
        const [isOpen, setIsOpen] = useState(false);
        const [inputValue, setInputValue] = useState("");
        const [selectedDate, setSelectedDate] = useState<Date | null>(null);
        const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
        const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
        const [dropdownDirection, setDropdownDirection] = useState<"down" | "up">("down");

        const wrapperRef = useRef<HTMLDivElement>(null);
        const calendarRef = useRef<HTMLDivElement>(null);
        const inputRef = useRef<HTMLInputElement>(null);

        // Combine external ref with internal ref
        const combineRefs = React.useCallback(
            (node: HTMLInputElement | null) => {
                // Set internal ref
                if (inputRef.current !== node) {
                    (inputRef as React.MutableRefObject<HTMLInputElement | null>).current = node;
                }

                // Set external ref
                if (typeof ref === "function") {
                    ref(node);
                } else if (ref) {
                    (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
                }
            },
            [ref]
        ); // Parse date dari berbagai format
        const parseDate = (dateString: string): Date | null => {
            if (!dateString) return null;

            // Handle format YYYY-MM-DD (dari database)
            if (dateString.includes("-") && dateString.split("-")[0].length === 4) {
                const [year, month, day] = dateString.split("-");
                // Buat date dengan timezone lokal untuk menghindari UTC issues
                const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                return isNaN(date.getTime()) ? null : date;
            }

            // Handle format DD/MM/YYYY
            if (dateString.includes("/")) {
                const [day, month, year] = dateString.split("/");
                const parsedDay = parseInt(day);
                const parsedMonth = parseInt(month);
                const parsedYear = parseInt(year);

                if (parsedDay >= 1 && parsedDay <= 31 && parsedMonth >= 1 && parsedMonth <= 12 && parsedYear >= 2000) {
                    const date = new Date(parsedYear, parsedMonth - 1, parsedDay);
                    // Validate that the date is actually valid (e.g., Feb 30 doesn't exist)
                    if (date.getDate() === parsedDay && date.getMonth() === parsedMonth - 1) {
                        return date;
                    }
                }
            }

            return null;
        };

        // Format date untuk display (DD/MM/YYYY)
        const formatDisplayDate = (date: Date | null) => {
            if (!date) return "";

            const day = String(date.getDate()).padStart(2, "0");
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const year = date.getFullYear();

            return `${day}/${month}/${year}`;
        };

        // Format date untuk value (YYYY-MM-DD untuk backend)
        const formatValueDate = (date: Date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");
            return `${year}-${month}-${day}`;
        };

        const formatInputValue = (inputStr: string, cursorPosition: number = 0): { value: string; cursor: number } => {
            // Hapus semua karakter non-digit
            const digits = inputStr.replace(/\D/g, "");

            // Batasi maksimal 8 digit (DDMMYYYY)
            const limitedDigits = digits.slice(0, 8);

            let formattedValue = "";
            let newCursor = cursorPosition;

            if (limitedDigits.length >= 5) {
                // Format: DD/MM/YYYY
                let day = limitedDigits.slice(0, 2);
                let month = limitedDigits.slice(2, 4);
                let year = limitedDigits.slice(4, 8);

                // Validasi day (01-31)
                const dayInt = parseInt(day);
                if (dayInt > 31) day = "31";
                if (dayInt < 1 && day.length === 2) day = "01";

                // Validasi month (01-12)
                const monthInt = parseInt(month);
                if (monthInt > 12) month = "12";
                if (monthInt < 1 && month.length === 2) month = "01";

                if (year.length >= 4) {
                    const yearInt = parseInt(year);
                    if (yearInt < 2000) year = "2000";
                    if (yearInt > 2100) year = "2100";

                    // Validasi tanggal sesuai bulan
                    const maxDaysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
                    if (parseInt(day) > maxDaysInMonth) {
                        day = String(maxDaysInMonth).padStart(2, "0");
                    }
                }

                formattedValue = `${day}/${month}${year.length > 0 ? "/" + year : ""}`;
            } else if (limitedDigits.length >= 3) {
                // Format: DD/MM
                let day = limitedDigits.slice(0, 2);
                let month = limitedDigits.slice(2, 4);

                // Validasi day
                const dayInt = parseInt(day);
                if (dayInt > 31) day = "31";
                if (dayInt < 1 && day.length === 2) day = "01";

                // Validasi month
                const monthInt = parseInt(month);
                if (month.length === 2 && monthInt > 12) month = "12";
                if (month.length === 2 && monthInt < 1) month = "01";

                formattedValue = `${day}/${month}`;
            } else if (limitedDigits.length >= 1) {
                // Format: DD
                let day = limitedDigits.slice(0, 2);
                const dayInt = parseInt(day);
                if (day.length === 2 && dayInt > 31) day = "31";
                if (day.length === 2 && dayInt < 1) day = "01";
                formattedValue = day;
            } else {
                formattedValue = limitedDigits;
            }

            const oldLength = inputStr.length;
            const newLength = formattedValue.length;

            if (newLength > oldLength) {
                // Ada separator baru yang ditambahkan
                newCursor = Math.min(cursorPosition + 1, formattedValue.length);
            } else {
                newCursor = Math.min(cursorPosition, formattedValue.length);
            }

            return { value: formattedValue, cursor: newCursor };
        };

        // Validate date input
        const validateDateInput = (inputStr: string): Date | null => {
            if (inputStr.length !== 10) return null; // Must be DD/MM/YYYY format

            const [day, month, year] = inputStr.split("/").map(Number);

            if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 2000 && year <= 2100) {
                const date = new Date(year, month - 1, day);
                // Validate actual date (e.g., February 30th doesn't exist)
                if (date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year) {
                    return date;
                }
            }

            return null;
        };

        // Sync dengan value prop
        useEffect(() => {
            if (value) {
                let parsedDate: Date | null = null;

                // Handle Date object langsung
                if (value instanceof Date) {
                    parsedDate = new Date(value.getFullYear(), value.getMonth(), value.getDate());
                }
                // Handle string format
                else if (typeof value === "string" && value.trim() !== "") {
                    parsedDate = parseDate(value.trim());
                }

                if (parsedDate && !isNaN(parsedDate.getTime())) {
                    setSelectedDate(parsedDate);
                    setCurrentMonth(parsedDate);
                    // Selalu format ke DD/MM/YYYY untuk tampilan
                    const displayValue = formatDisplayDate(parsedDate);
                    setInputValue(displayValue);
                } else {
                    // Jika parsing gagal, reset state
                    setSelectedDate(null);
                    setInputValue("");
                }
            } else {
                setSelectedDate(null);
                setInputValue("");
            }
        }, [value]);

        useEffect(() => {
            if (isOpen && wrapperRef.current) {
                const updatePosition = () => {
                    if (!wrapperRef.current) return;

                    const rect = wrapperRef.current.getBoundingClientRect();
                    const viewportHeight = window.innerHeight;
                    const viewportWidth = window.innerWidth;
                    const dropdownHeight = 350;
                    const dropdownWidth = 280;

                    // Hitung ruang yang tersedia
                    const spaceBelow = viewportHeight - rect.bottom;
                    const spaceAbove = rect.top;
                    const spaceRight = viewportWidth - rect.left;

                    // Tentukan arah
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
                        // Posisi horizontal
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

                // Update posisi langsung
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
        }, [isOpen, usePortal]);

        // ✅ PERBAIKI: Click outside handler yang lebih baik
        useEffect(() => {
            const handleClickOutside = (event: MouseEvent) => {
                const target = event.target as Node;

                if (!isOpen) return;

                const isClickInWrapper = wrapperRef.current?.contains(target);
                const isClickInCalendar = calendarRef.current?.contains(target);

                if (!isClickInWrapper && !isClickInCalendar) {
                    setIsOpen(false);
                }
            };

            if (isOpen) {
                // Delay sedikit untuk mencegah immediate close
                setTimeout(() => {
                    document.addEventListener("mousedown", handleClickOutside);
                }, 0);

                return () => {
                    document.removeEventListener("mousedown", handleClickOutside);
                };
            }
        }, [isOpen]);

        const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const rawValue = e.target.value;
            const cursorPos = e.target.selectionStart || 0;

            const { value: formattedValue, cursor: newCursor } = formatInputValue(rawValue, cursorPos);

            setInputValue(formattedValue);

            requestAnimationFrame(() => {
                if (inputRef.current) {
                    inputRef.current.setSelectionRange(newCursor, newCursor);
                }
            });

            // Validate dan update hanya jika format lengkap (10 karakter)
            if (formattedValue.length === 10) {
                const validDate = validateDateInput(formattedValue);
                if (validDate) {
                    setSelectedDate(validDate);
                    setCurrentMonth(validDate);

                    // Trigger onChange dengan format backend (YYYY-MM-DD)
                    const syntheticEvent = {
                        target: {
                            name: props.name || id,
                            value: formatValueDate(validDate),
                            id: id,
                        },
                    } as React.ChangeEvent<HTMLInputElement>;

                    onChange?.(syntheticEvent);
                }
            } else if (formattedValue === "") {
                // Clear date
                setSelectedDate(null);
                const syntheticEvent = {
                    target: {
                        name: props.name || id,
                        value: "",
                        id: id,
                    },
                } as React.ChangeEvent<HTMLInputElement>;
                onChange?.(syntheticEvent);
            }
        };

        // Handle date selection from calendar
        const handleDateSelect = (date: Date) => {
            setSelectedDate(date);
            setInputValue(formatDisplayDate(date));

            const syntheticEvent = {
                target: {
                    name: props.name || id,
                    value: formatValueDate(date),
                    id: id,
                },
            } as React.ChangeEvent<HTMLInputElement>;

            onChange?.(syntheticEvent);
            setIsOpen(false);
        };

        // Navigate month
        const navigateMonth = (direction: "prev" | "next") => {
            setCurrentMonth(prev => {
                const newMonth = new Date(prev);
                if (direction === "prev") {
                    newMonth.setMonth(newMonth.getMonth() - 1);
                } else {
                    newMonth.setMonth(newMonth.getMonth() + 1);
                }
                return newMonth;
            });
        };

        // Set today
        const setToday = () => {
            const today = new Date();
            handleDateSelect(today);
        };

        // Clear date
        const clearDate = () => {
            setSelectedDate(null);
            setInputValue("");

            const syntheticEvent = {
                target: {
                    name: props.name || id,
                    value: "",
                    id: id,
                },
            } as React.ChangeEvent<HTMLInputElement>;

            onChange?.(syntheticEvent);

            // Focus back to input
            inputRef.current?.focus();
        };

        // Generate calendar days
        const generateCalendarDays = () => {
            const year = currentMonth.getFullYear();
            const month = currentMonth.getMonth();

            const firstDay = new Date(year, month, 1);
            const startDate = new Date(firstDay);
            startDate.setDate(startDate.getDate() - firstDay.getDay());

            const days: Date[] = [];
            const currentDate = new Date(startDate);

            for (let i = 0; i < 42; i++) {
                days.push(new Date(currentDate));
                currentDate.setDate(currentDate.getDate() + 1);
            }

            return days;
        };

        if (loading) {
            return <Skeleton className="h-10 w-full rounded-md" />;
        }

        const renderCalendar = () => {
            if (!isOpen) return null;

            const days = generateCalendarDays();
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

            const calendarContent = (
                <motion.div
                    ref={calendarRef}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="rounded-md border border-gray-300 bg-white p-3 shadow-lg"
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
                                  width: "280px",
                                  zIndex: 50,
                              }
                    }
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="mb-3 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                navigateMonth("prev");
                            }}
                            className="rounded p-1 transition-colors hover:bg-gray-100"
                        >
                            <ChevronLeftIcon className="h-4 w-4 text-gray-600" />
                        </button>

                        <span className="text-sm font-semibold text-gray-900">
                            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                        </span>

                        <button
                            type="button"
                            onClick={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                navigateMonth("next");
                            }}
                            className="rounded p-1 transition-colors hover:bg-gray-100"
                        >
                            <ChevronRightIcon className="h-4 w-4 text-gray-600" />
                        </button>
                    </div>

                    {/* Day names */}
                    <div className="mb-2 grid grid-cols-7 gap-0.5">
                        {dayNames.map(day => (
                            <div key={day} className="py-1 text-center text-xs font-medium text-gray-500">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar grid */}
                    <div className="mb-3 grid grid-cols-7 gap-0.5">
                        {days.map((day, index) => {
                            const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
                            const isSelected = selectedDate && day.toDateString() === selectedDate.toDateString();
                            const isToday = day.toDateString() === new Date().toDateString();

                            return (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={e => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleDateSelect(day);
                                    }}
                                    onMouseDown={e => {
                                        e.preventDefault();
                                    }}
                                    className={`mx-auto flex h-7 w-7 items-center justify-center rounded text-xs transition-colors ${isCurrentMonth ? "text-gray-900" : "text-gray-400"} ${
                                        isSelected
                                            ? "bg-accent-active font-semibold text-white"
                                            : isToday
                                              ? "bg-blue-100 font-medium text-blue-600"
                                              : "hover:bg-gray-100"
                                    } `}
                                >
                                    {day.getDate()}
                                </button>
                            );
                        })}
                    </div>

                    {/* Footer actions */}
                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                setToday();
                            }}
                            onMouseDown={e => {
                                e.preventDefault();
                            }}
                            className="rounded px-3 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800"
                        >
                            Today
                        </button>
                        <button
                            type="button"
                            onClick={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                clearDate();
                                setIsOpen(false);
                            }}
                            onMouseDown={e => {
                                e.preventDefault();
                            }}
                            className="rounded px-3 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
                        >
                            Clear
                        </button>
                    </div>
                </motion.div>
            );

            if (usePortal) {
                return createPortal(calendarContent, document.body);
            }

            return calendarContent;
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
                        ref={combineRefs}
                        id={id}
                        type="text"
                        value={inputValue}
                        onChange={handleInputChange}
                        onFocus={e => {
                            // Handle default date logic jika diperlukan
                            if (!selectedDate && defaultMonth !== undefined && defaultYear !== undefined) {
                                const defaultDate = new Date(defaultYear, defaultMonth, 1);
                                setCurrentMonth(defaultDate);
                            }
                            props.onFocus?.(e);
                        }}
                        onBlur={props.onBlur}
                        disabled={disabled}
                        placeholder="dd/mm/yyyy"
                        maxLength={10}
                        className={`block w-full rounded-md border px-3 py-2 text-xs shadow-sm transition-colors ${
                            disabled
                                ? "cursor-not-allowed border-gray-200 bg-primary-foreground text-accent"
                                : "border-accent-light bg-white hover:border-accent-active focus:border-accent-active focus:outline-none focus:ring-accent-active"
                        } ${error ? "border-red-400" : ""} ${isOpen ? "border-accent-active ring-1 ring-accent-active" : ""} pr-20`}
                    />

                    {/* Calendar button */}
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
                        <CalendarIcon className={`h-4 w-4 ${disabled ? "text-gray-300" : "text-gray-400"}`} />
                    </button>

                    <AnimatePresence>{renderCalendar()}</AnimatePresence>
                </div>

                {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            </div>
        );
    }
);

DatePickerInput.displayName = "DatePickerInput";

export default DatePickerInput;
