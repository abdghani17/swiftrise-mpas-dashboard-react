import { FailedDetail, ImportError } from "@/pages/machine-model/components/ImportErrorMachineModal";
import { Errors } from "@/types/Error/ErrorArray";
import { AxiosError } from "axios";

export const transformApiErrors = (errors: Array<Record<string, string>> | Errors | undefined): Errors => {
    if (!errors) return {};

    if (Array.isArray(errors)) {
        // Transform array format to flat object format
        const errorMap: Errors = {};
        errors.forEach(errObj => {
            Object.entries(errObj).forEach(([field, message]) => {
                errorMap[field] = message;
            });
        });
        return errorMap;
    }

    // Already in flat object format
    return errors;
};

export const handleApiError = (
    error: unknown
): {
    message?: string;
    validationErrors: Errors;
} => {
    if (!error || typeof error !== "object" || !("response" in error)) {
        return { validationErrors: {} };
    }

    const axiosError = error as {
        response?: {
            data?: {
                message?: string;
                errors?: Array<Record<string, string>> | Errors;
            };
        };
    };

    const message = axiosError.response?.data?.message;
    const validationErrors = transformApiErrors(axiosError.response?.data?.errors);

    return {
        message,
        validationErrors,
    };
};

export function setApiErrorsToForm<T>(apiErrors: Errors, setError: (field: keyof T, error: { message: string }) => void) {
    Object.entries(apiErrors).forEach(([field, message]) => {
        setError(field as keyof T, { message });
    });
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
    if (err && typeof err === "object" && "isAxiosError" in err && (err as AxiosError).isAxiosError) {
        const axiosErr = err as AxiosError<{ message?: string }>;
        return axiosErr.response?.data?.message || fallback;
    }
    return fallback;
}

export function getApiErrorErrors(err: unknown): Array<Record<string, string>> | null {
    if (err && typeof err === "object" && "isAxiosError" in err && (err as AxiosError).isAxiosError) {
        const axiosErr = err as AxiosError<{ errors?: Array<Record<string, string>> }>;
        return axiosErr.response?.data?.errors || null;
    }

    // Handle HttpClientError
    if (err && typeof err === "object" && "response" in err && err.response && typeof err.response === "object" && "data" in err.response) {
        const httpErr = err as { response: { data: { errors?: Array<Record<string, string>> } } };
        return httpErr.response.data?.errors || null;
    }

    return null;
}

export function getApiErrorData(err: unknown): {
    message?: string;
    data?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
    errors?: Array<Record<string, string>>;
} | null {
    // Handle AxiosError
    if (err && typeof err === "object" && "isAxiosError" in err && (err as AxiosError).isAxiosError) {
        const axiosErr = err as AxiosError<{
            message?: string;
            data?: Record<string, unknown>;
            metadata?: Record<string, unknown>;
            errors?: Array<Record<string, string>>;
        }>;
        return axiosErr.response?.data || null;
    }

    // Handle HttpClientError
    if (err && typeof err === "object" && "response" in err && err.response && typeof err.response === "object" && "data" in err.response) {
        const httpErr = err as {
            response: {
                data: {
                    message?: string;
                    data?: Record<string, unknown>;
                    metadata?: Record<string, unknown>;
                    errors?: Array<Record<string, string>>;
                };
            };
        };
        return httpErr.response.data || null;
    }

    return null;
}

export function processImportErrorsToDetails(errors: Array<Record<string, string>> | null): FailedDetail[] {
    if (!errors) return [];

    return errors.flatMap((err: Record<string, string>) => {
        const keys = Object.keys(err);
        return keys
            .filter(key => key.startsWith("row."))
            .map(key => ({
                row: Number(key.replace("row.", "")),
                error: err[key],
            }));
    });
}

export function handleImportError(error: unknown): ImportError {
    // Try to get error data from API response
    const errorData = getApiErrorData(error);
    const specificErrors = getApiErrorErrors(error) || [];

    if (errorData) {
        return {
            message: errorData.message || "Import failed",
            data: errorData.data || {},
            metadata: errorData.metadata || {},
            errors: specificErrors,
            failed_details: processImportErrorsToDetails(specificErrors),
        };
    }

    // Fallback for non-API errors
    if (error instanceof Error) {
        return {
            message: error.message,
            data: {},
            metadata: {},
            errors: [],
            failed_details: [{ row: 0, error: error.message }],
        };
    }

    return {
        message: "Unknown error",
        data: {},
        metadata: {},
        errors: [],
        failed_details: [{ row: 0, error: "Unknown error" }],
    };
}
