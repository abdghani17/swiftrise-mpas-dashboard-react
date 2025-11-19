import { CardForm, Input, Skeleton } from "@/components/ui";
import { createSkeletonArray, getFieldProps } from "@/lib/utils/formUtils";
import { FormData } from "@/pages/machine-brand/types/Formdata";
import React from "react";
import { FieldErrors, UseFormRegister } from "react-hook-form";

interface MachineBrandFormProps {
    register?: UseFormRegister<FormData>;
    errors: FieldErrors<FormData>;
    loading?: boolean;
}

const MachineBrandForm: React.FC<MachineBrandFormProps> = ({ register, errors, loading }) => {
    if (loading) {
        // Tampilkan skeleton jika loading
        return (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {createSkeletonArray(22).map(index => (
                    <Skeleton key={index} className="h-10 w-full rounded-md" />
                ))}
            </div>
        );
    }

    return (
        <div className="grid-cols-1 gap-4 md:grid-cols-2">
            <CardForm title="Brand Information">
                <Input
                    label="Machine Brand"
                    id="name"
                    type="text"
                    placeholder="SHANTUI"
                    onlyLetters
                    maxLength={50}
                    {...getFieldProps(register, errors, "name")}
                    loading={loading}
                    style={{ textTransform: "uppercase" }}
                    required
                />
            </CardForm>
        </div>
    );
};

export default MachineBrandForm;
