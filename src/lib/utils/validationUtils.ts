/**
 * Validation Helpers
 * Global utilities for Yup validation
 */

import { Errors } from "@/types/Error/ErrorArray";
import * as yup from "yup";

export const formatYupValidationErrors = (error: yup.ValidationError): Errors => {
    const errors: Errors = {};

    error.inner.forEach(err => {
        if (err.path) {
            errors[err.path] = err.message;
        }
    });

    return errors;
};

export const validateWithYup = async <T>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    schema: yup.ObjectSchema<any>,
    data: unknown
): Promise<{ success: true; data: T } | { success: false; errors: Errors }> => {
    try {
        const validatedData = await schema.validate(data, {
            abortEarly: false,
        });
        return { success: true, data: validatedData };
    } catch (error) {
        if (error instanceof yup.ValidationError) {
            const errors = formatYupValidationErrors(error);
            return { success: false, errors };
        }
        throw error; // Re-throw non-validation errors
    }
};
