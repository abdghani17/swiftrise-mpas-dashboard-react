export interface FailedDetail {
    row: number;
    error: string;
}

export interface ImportError {
    message: string;
    data: Record<string, unknown>;
    metadata: Record<string, unknown>;
    errors: Array<Record<string, string>>;
    failed_details: FailedDetail[];
}
