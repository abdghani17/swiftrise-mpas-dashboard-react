export interface Metadata {
    current_page: number;
    per_page: number;
    last_page: number;
    total: number;
}

export interface APIListResponse {
    metadata: Metadata;
    data: Data;
    errors: string[];
    message: string;
}

export interface Data {
    machine_brands: MachineBrands[];
}

export interface MachineBrands {
    id: string;
    name: string;
}
