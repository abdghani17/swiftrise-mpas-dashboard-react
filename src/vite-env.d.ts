/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_APP_NAME: string;
    readonly VITE_APP_ENV: string;
    readonly VITE_APP_DEBUG: string;
    readonly VITE_APP_VERSION: string;
    readonly VITE_APP_RBAC_USER_API_BASE_URL: string;
    readonly VITE_APP_MULTIPARTS_API_BASE_URL: string;
    readonly VITE_APP_JWT_SECRET: string;
    readonly VITE_APP_SENTRY_DSN: string;
    readonly VITE_APP_SENTRY_TRACES_SAMPLE_RATE: string;
    readonly VITE_APP_MAX_SPAREPART_PARTALIASES: string;
    readonly VITE_APP_ASSET_URL: string;
    readonly VITE_APP_LOCALE: string;
    readonly VITE_APP_FALLBACK_LOCALE: string;
    readonly VITE_APP_API_BASE_URL: string;
    // more env variables...
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
