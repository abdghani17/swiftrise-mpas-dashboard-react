import { Button, LoadingOverlay } from "@/components/ui";
import { healthcheck, HealthCheckResponse } from "@/lib/utils/apiHealthCheckUtils";
import React, { useEffect, useState } from "react";

const HealthCheckPage: React.FC = () => {
    const [healthResult, setHealthResult] = useState<HealthCheckResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleHealthCheck = async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await healthcheck();
            setHealthResult(result);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        handleHealthCheck();
    }, []);

    const renderHealthResult = (result: HealthCheckResponse) => {
        const downServices = result.services.filter(s => !s.status).length;
        const totalServices = result.services.length;

        return (
            <div className="space-y-6">
                {/* Overall Status Card */}
                <div
                    className={`rounded-lg border-2 p-6 ${result.overall_status ? "border-emerald-400 bg-emerald-50" : "border-rose-400 bg-rose-50"}`}
                >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">Overall Status</h2>
                            <p className="mt-1 text-sm text-gray-600">{new Date(result.timestamp).toLocaleString()}</p>
                            {!result.overall_status && (
                                <p className="mt-2 text-sm font-medium text-rose-700">
                                    {downServices} of {totalServices} service
                                    {downServices !== 1 ? "s" : ""} down
                                </p>
                            )}
                        </div>
                        <div
                            className={`self-start whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold sm:self-center ${
                                result.overall_status ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                            }`}
                        >
                            {result.overall_status ? "All Systems Normal" : "Issues Detected"}
                        </div>
                    </div>
                </div>

                {/* Services Grid */}
                <div className="grid gap-4 md:grid-cols-2">
                    {result.services.map((service, index) => (
                        <div key={index} className="rounded-lg border-2 border-gray-200 bg-white p-5 transition-shadow hover:shadow-md">
                            {/* Service Header */}
                            <div className="mb-4 flex items-start justify-between">
                                <h3 className="flex-1 text-base font-semibold text-gray-900">{service.service}</h3>
                                <div
                                    className={`ml-3 mt-1 h-3 w-3 flex-shrink-0 rounded-full ${
                                        service.status ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" : "bg-rose-500"
                                    }`}
                                    title={service.status ? "Available" : "Unavailable"}
                                />
                            </div>

                            {/* Service Status */}
                            <div className="space-y-3">
                                {/* Service Status */}
                                <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                                    <span className="text-sm font-medium text-gray-600">Service Status:</span>
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            service.status ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                                        }`}
                                    >
                                        {service.status ? "Active" : "Inactive"}
                                    </span>
                                </div>

                                {/* API Service Info */}
                                {service.apiService && (
                                    <div className="rounded border border-gray-200 bg-gray-50 p-3">
                                        <div className="space-y-1 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">API Service:</span>
                                                <span className="font-medium text-gray-900">{service.apiService}</span>
                                            </div>
                                            {service.apiVersion && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Version:</span>
                                                    <span className="font-medium text-gray-900">{service.apiVersion}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Error Message */}
                            {!service.status && service.error && (
                                <div className="mt-4 rounded border border-rose-200 bg-rose-50 p-3">
                                    <p className="mb-1 text-xs font-semibold text-rose-900">Error Details:</p>
                                    <p className="break-words text-xs text-rose-700">{service.error}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
                <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                    {/* Header */}
                    <div className="border-b border-gray-200 px-6 py-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">API Health Check</h1>
                                <p className="mt-1 text-sm text-gray-600">Monitor the health status of all API services</p>
                            </div>
                            <Button onClick={handleHealthCheck} disabled={loading} className="w-full shrink-0 sm:w-auto">
                                {loading ? "Checking..." : "Check Status"}
                            </Button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="px-6 py-6">
                        {loading && <LoadingOverlay />}

                        {error && (
                            <div className="mb-6 rounded-lg border-2 border-rose-200 bg-rose-50 p-4">
                                <div className="flex items-start gap-3">
                                    <div className="mt-0.5 flex-shrink-0">
                                        <svg className="h-5 w-5 text-rose-500" viewBox="0 0 20 20" fill="currentColor">
                                            <path
                                                fillRule="evenodd"
                                                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-rose-900">Error occurred</h3>
                                        <p className="mt-1 text-sm text-rose-700">{error}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {healthResult && !error && renderHealthResult(healthResult)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HealthCheckPage;
