import { API_ENDPOINTS } from "@/constants/index";
import { multipartsApiClient } from "@/lib/http/httpClient";
import { getApiErrorMessage } from "@/lib/utils/apiErrorUtils";
import { GetMachineBrandResponse } from "@/pages/machine-brand/types/Formdata";
import { APIListResponse } from "@/pages/machine-brand/types/MachineBrandList";
import { useEffect, useState } from "react";

// Hook untuk operasi READ (list & detail)
export const useMachineBrandList = (searchParams: URLSearchParams) => {
    const [machineBrand, setMachineBrand] = useState<APIListResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const page = searchParams.get("page") || "1";
    const searchQuery = searchParams.get("search") || "";
    const limit = searchParams.get("limit") || "20";

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await multipartsApiClient.get<APIListResponse>(
                    `${API_ENDPOINTS.V1.MACHINE_BRANDS}?page=${page}&search=${searchQuery}&limit=${limit}`
                );
                setMachineBrand(response.data);
            } catch {
                setError("Failed to load machine brands");
            } finally {
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(() => {
            loadData();
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [page, searchQuery, limit]);

    return { machineBrand, loading, error };
};

// Hook untuk CREATE
export const useCreateMachineBrand = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createBrand = async (data: { name: string }) => {
        setLoading(true);
        setError(null);

        try {
            const response = await multipartsApiClient.post(API_ENDPOINTS.V1.MACHINE_BRANDS, data);
            return response.data;
        } catch (err: unknown) {
            setError(getApiErrorMessage(err, "Failed to create machine brand"));
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { createBrand, loading, error };
};

// Hook untuk READ single brand (detail)
export const useMachineBrandDetail = (id: string | undefined) => {
    const [brandDetail, setBrandDetail] = useState<GetMachineBrandResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        const loadData = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await multipartsApiClient.get<GetMachineBrandResponse>(`${API_ENDPOINTS.V1.MACHINE_BRANDS}/${id}`);
                setBrandDetail(response.data);
            } catch {
                setError("Failed to load machine brand");
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [id]);

    return { brandDetail, loading, error };
};

// Hook untuk UPDATE
export const useUpdateMachineBrand = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const updateBrand = async (id: string, data: { name: string }) => {
        setLoading(true);
        setError(null);

        try {
            const response = await multipartsApiClient.put(`${API_ENDPOINTS.V1.MACHINE_BRANDS}/${id}`, data);
            return response.data;
        } catch (err: unknown) {
            setError(getApiErrorMessage(err, "Failed to update machine brand"));
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { updateBrand, loading, error };
};

//useDeleteMachineBrand
//useMachineBrandInitData
