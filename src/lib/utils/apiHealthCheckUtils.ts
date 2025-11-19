/**
 * API Health Check Utilities
 * Functions to check API status using ping and healthcheck endpoints
 * These functions call the backend APIs to verify connectivity
 */

export interface PingResponse {
    message: string;
    data: {
        message: string;
        timestamp: string;
        service: string;
        version: string;
    };
    metadata: string[];
    errors: string[];
}

export interface ServiceHealthCheck {
    service: string;
    status: boolean;
    url: string;
    error?: string;
    apiService?: string; // Service name from API response
    apiVersion?: string; // Version from API response
}

export interface HealthCheckResponse {
    overall_status: boolean;
    services: ServiceHealthCheck[];
    timestamp: string;
}

const pingService = async (baseUrl: string, serviceName: string): Promise<ServiceHealthCheck> => {
    try {
        const response = await fetch(`${baseUrl}/v1/utilities/ping`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });

        const isSuccessful = response.ok;
        let error: string | undefined;
        let apiService: string | undefined;
        let apiVersion: string | undefined;

        if (isSuccessful) {
            const data: PingResponse = await response.json();

            apiService = data.data?.service;
            apiVersion = data.data?.version;
        } else {
            error = `${response.statusText}`;
        }

        return {
            service: serviceName,
            status: isSuccessful,
            url: baseUrl,
            error,
            apiService,
            apiVersion,
        };
    } catch (err) {
        return {
            service: serviceName,
            status: false,
            url: baseUrl,
            error: err instanceof Error ? err.message : "Unknown error",
        };
    }
};

export const healthcheck = async (): Promise<HealthCheckResponse> => {
    const services: ServiceHealthCheck[] = [];

    // Define services to check from environment variables
    const serviceConfigs = [
        {
            name: "RBAC API",
            envKey: "VITE_APP_RBAC_USER_API_BASE_URL",
        },
        {
            name: "MULTIPARTS API",
            envKey: "VITE_APP_MULTIPARTS_API_BASE_URL",
        },
    ];

    // Check each service
    for (const config of serviceConfigs) {
        const baseUrl = import.meta.env[config.envKey];
        if (baseUrl) {
            // If env var exists, ping the service
            const result = await pingService(baseUrl, config.name);
            services.push(result);
        } else {
            // If env var doesn't exist, show service as unavailable
            services.push({
                service: config.name,
                status: false,
                url: "Not configured",
                error: `Environment variable ${config.envKey} is not set`,
            });
        }
    }

    // Determine overall status
    const overall_status = services.every(service => service.status);

    return {
        overall_status,
        services,
        timestamp: new Date().toISOString(),
    };
};
