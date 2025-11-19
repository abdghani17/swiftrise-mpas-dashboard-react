import classNames from "@/lib/utils/classNamesUtils";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import React, { InputHTMLAttributes, useState } from "react";
import Skeleton from "./Skeleton";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value"> {
    label?: string;
    id: string;
    error?: string;
    loading?: boolean;
    description?: string;
    info?: string;
    required?: boolean;
    tooltipPosition?: "label" | "description";
    tooltipAlign?: "left" | "center" | "right";
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
    ({ label, id, error, loading, className, description, info, required, tooltipPosition = "label", tooltipAlign = "center", ...props }, ref) => {
        const [tooltipVisible, setTooltipVisible] = useState(false);

        // Tentukan class posisi tooltip
        let tooltipAlignClass = "left-1/2 -translate-x-1/2";
        if (tooltipAlign === "left") tooltipAlignClass = "left-0";
        if (tooltipAlign === "right") tooltipAlignClass = "right-0";

        if (loading) {
            return <Skeleton className="h-10 w-full rounded-md" />;
        }

        return (
            <div>
                {/* Label & Tooltip (if tooltipPosition === 'label') */}
                {label && (
                    <div className="flex items-center space-x-1">
                        <label htmlFor={id} className="block select-none text-xs font-medium text-fontprimary">
                            {label}
                            {required && <span className="ml-1 text-red-500">*</span>}
                        </label>
                        {info && tooltipPosition === "label" && (
                            <div
                                className="relative flex items-center"
                                onMouseEnter={() => setTooltipVisible(true)}
                                onMouseLeave={() => setTooltipVisible(false)}
                                onFocus={() => setTooltipVisible(true)}
                                onBlur={() => setTooltipVisible(false)}
                                tabIndex={0}
                                aria-describedby={`${id}-info-tooltip`}
                                role="button"
                            >
                                <InformationCircleIcon className="h-4 w-4 cursor-pointer text-blue-500" aria-hidden="true" />
                                {tooltipVisible && (
                                    <div
                                        id={`${id}-info-tooltip`}
                                        role="tooltip"
                                        className={`absolute bottom-full z-10 mb-2 w-48 rounded-md border border-accent bg-primary px-3 py-2 text-xs text-fontprimary opacity-100 shadow-lg transition-opacity duration-300 focus:outline-none ${tooltipAlignClass}`}
                                    >
                                        {info}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                <div className="mt-1 flex items-center space-x-2">
                    <input
                        {...props}
                        ref={ref}
                        type="checkbox"
                        id={id}
                        className={classNames(
                            "h-4 w-4 rounded border-gray-300 text-accent focus:ring-accent",
                            error ? "border-red-400 ring-red-400" : "",
                            className
                        )}
                    />
                    {description && (
                        <div className="relative flex items-center">
                            <label htmlFor={id} className="cursor-pointer text-xs text-gray-600">
                                {description}
                            </label>
                            {info && tooltipPosition === "description" && (
                                <span
                                    className="ml-1 flex items-center"
                                    onMouseEnter={() => setTooltipVisible(true)}
                                    onMouseLeave={() => setTooltipVisible(false)}
                                    onFocus={() => setTooltipVisible(true)}
                                    onBlur={() => setTooltipVisible(false)}
                                    tabIndex={0}
                                    aria-describedby={`${id}-info-tooltip`}
                                    role="button"
                                >
                                    <InformationCircleIcon className="h-4 w-4 cursor-pointer text-blue-500" aria-hidden="true" />
                                    {tooltipVisible && (
                                        <div
                                            id={`${id}-info-tooltip`}
                                            role="tooltip"
                                            className={`absolute bottom-full z-10 mb-2 w-48 rounded-md border border-accent bg-primary px-3 py-2 text-xs text-fontprimary opacity-100 shadow-lg transition-opacity duration-300 focus:outline-none ${tooltipAlignClass}`}
                                        >
                                            {info}
                                        </div>
                                    )}
                                </span>
                            )}
                        </div>
                    )}
                </div>
                {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            </div>
        );
    }
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
