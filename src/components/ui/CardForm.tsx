import classNames from "@/lib/utils/classNamesUtils";
import { LockClosedIcon, LockOpenIcon, TrashIcon } from "@heroicons/react/24/outline";
import React from "react";
import Button from "./Button";
import Checkbox from "./CheckBox";

interface FormCardProps {
    title?: string;
    children?: React.ReactNode;
    className?: string;
    onAdd?: () => void;
    onRemove?: () => void;
    showAddButton?: boolean;
    showRemoveButton?: boolean;
    onLockToggle?: () => void;
    isLocked?: boolean;
    stacked?: boolean;
    showCheckbox?: boolean;
    checkboxLabel?: string;
    checkboxChecked?: boolean;
    onCheckboxChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    numberCircle?: boolean;
}

const FormCard: React.FC<FormCardProps> = ({
    title,
    children,
    className,
    onAdd,
    onRemove,
    showAddButton = false,
    showRemoveButton = false,
    onLockToggle,
    isLocked = false,
    showCheckbox = false,
    checkboxLabel,
    checkboxChecked,
    onCheckboxChange,
    stacked = false,
    numberCircle = false,
}) => {
    return (
        <div className={classNames("col-span-2 mb-2 rounded-md border border-accent-light p-4", className)}>
            <div className="flex items-center justify-between">
                <h3 className="mb-4 flex items-center text-lg font-semibold text-fontprimary">
                    {numberCircle && title && !isNaN(Number(title)) ? (
                        <span className="mb-4 mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent-active font-bold text-white">
                            {title}
                        </span>
                    ) : (
                        title
                    )}
                </h3>
                <div className="flex items-center gap-2">
                    {showCheckbox && (
                        <label className="ml-4 flex items-center text-xs">
                            <Checkbox id="duplicate-checkbox" checked={checkboxChecked ?? false} onChange={onCheckboxChange ?? (() => {})} />
                            <span className="ml-2">{checkboxLabel}</span>
                        </label>
                    )}
                    {typeof isLocked === "boolean" && onLockToggle && (
                        <Button type="button" variant="secondary" className="border-none text-xs" onClick={onLockToggle}>
                            {isLocked ? (
                                <LockClosedIcon className="size-5 text-red-500" title="Unlock Form" />
                            ) : (
                                <LockOpenIcon className="size-5 text-accent-active" title="Lock Form" />
                            )}
                        </Button>
                    )}
                    {showRemoveButton && onRemove && (
                        <Button type="button" variant="logout" className="border-none text-xs" onClick={onRemove}>
                            <TrashIcon className="size-5 text-red-500" title="Delete Contact" />
                        </Button>
                    )}
                    {showAddButton && onAdd && (
                        <Button type="button" variant="secondary" onClick={onAdd}>
                            + Add
                        </Button>
                    )}
                </div>
            </div>
            {/* Tambah overflow-visible untuk container children */}
            <div className={classNames("grid gap-4 overflow-visible", stacked ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2")}>{children}</div>
        </div>
    );
};

export default FormCard;
