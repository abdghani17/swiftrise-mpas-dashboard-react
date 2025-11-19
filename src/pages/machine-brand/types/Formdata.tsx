export interface FormData {
    name: string;
}

export interface ExtendedFormData extends FormData {
    id: string;
}

export interface GetMachineBrandResponse {
    message: string;
    data: {
        machine_brand: ExtendedFormData;
    };
    metadata: [];
    errors: [];
}
