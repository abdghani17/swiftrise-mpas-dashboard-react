// API Endpoints
export const API_ENDPOINTS = {
    V1: {
        MACHINE_BRANDS: "/v1/machine-brands",
        MACHINE_TYPES: "/v1/machine-types",
        MACHINE_MODELS: "/v1/machine-models",
        MACHINE_ATTACHMENTS: "/v1/attachments",
        MACHINE_COMPATIBILITIES: "/v1/machine-compatibilities",
        PART_COMPONENTS: "/v1/part-components",
        PART_BRANDS: "/v1/part-brands",
        SPARE_PARTS: "/v1/parts",
    },
} as const;

// Pagination
export const PAGINATION = {
    DEFAULT_PAGE_SIZE: 20,
    PAGE_SIZE_OPTIONS: [20, 50, 100],
} as const;

// HTTP Status Codes
export const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    VALIDATION_ERROR: 422,
    SERVER_ERROR: 500,
} as const;
