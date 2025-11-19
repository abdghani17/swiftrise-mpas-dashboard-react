/**
 * Form Helper Functions
 * Global utilities for consistent form handling across components
 */

import { FieldErrors, FieldPath, FieldValues, UseFormRegister } from "react-hook-form";

/**
 * Extract error message from react-hook-form FieldErrors
 * Handles the common pattern of checking if error message is a string
 */
export const getFieldError = <T extends FieldValues>(errors: FieldErrors<T>, fieldName: FieldPath<T>): string | undefined => {
    const error = errors[fieldName];
    return typeof error?.message === "string" ? error.message : undefined;
};

/**
 * Get register props for form fields with optional register
 * Handles the common pattern of conditional register usage
 */
export const getFieldRegister = <T extends FieldValues>(register: UseFormRegister<T> | undefined, fieldName: FieldPath<T>) => {
    return register ? register(fieldName) : {};
};

/**
 * Combined field props helper
 * Returns both register and error props for form fields
 */
export const getFieldProps = <T extends FieldValues>(register: UseFormRegister<T> | undefined, errors: FieldErrors<T>, fieldName: FieldPath<T>) => {
    return {
        ...getFieldRegister(register, fieldName),
        error: getFieldError(errors, fieldName),
    };
};

/**
 * Loading State Helpers
 * Consistent loading UI patterns across components
 */

/**
 * Generate skeleton loading array
 * Useful for consistent loading states
 */
export const createSkeletonArray = (count: number) => {
    return Array.from({ length: count }, (_, index) => index);
};
