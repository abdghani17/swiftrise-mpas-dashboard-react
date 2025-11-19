import { validateWithYup } from "@/lib/utils/validationUtils";
import * as yup from "yup";

// Centralized field definitions
export const machineBrandFields = {
    name: yup.string().required("Machine brand name is required").max(50, "Machine brand name must not exceed 50 characters").trim(),
};

// Single schema for create & update
export const machineBrandSchema = yup.object({
    name: machineBrandFields.name,
});

// Type inference
export type MachineBrandFormData = yup.InferType<typeof machineBrandSchema>;

// Validation helper
export const validateMachineBrand = async (data: unknown) => await validateWithYup<MachineBrandFormData>(machineBrandSchema, data);
