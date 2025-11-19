import React from "react";
import { FormData } from "../../pages/auth/types/Formdata";
import FormCard from "../ui/CardForm";
import TextInput from "../ui/Input";

interface ChangePasswordProps {
    formData: FormData;
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    loading?: boolean;
    errors: Record<string, string>;
    className?: string;
}

const ChangePasswordForm: React.FC<ChangePasswordProps> = ({ formData, onChange, loading, errors }) => {
    return (
        <div className="grid grid-cols-1 gap-4 overflow-y-auto pr-4 md:grid-cols-2" style={{ maxHeight: "calc(100vh - 220px)", overflowY: "auto" }}>
            <FormCard title="Change Password">
                <TextInput
                    label="Old Password"
                    id="old_password"
                    type="password"
                    name="old_password"
                    placeholder="Old Password"
                    value={formData.old_password}
                    onChange={onChange}
                    error={errors.old_password}
                    loading={loading}
                />
                <TextInput
                    label="New Password"
                    id="new_password"
                    type="password"
                    name="new_password"
                    placeholder="New password"
                    minLength={8}
                    value={formData.new_password}
                    onChange={onChange}
                    error={errors.new_password}
                    loading={loading}
                />
                <TextInput
                    label="Confirm New Password"
                    id="confirm_new_password"
                    type="password"
                    name="confirm_new_password"
                    placeholder="Confirm New Password"
                    value={formData.confirm_new_password}
                    onChange={onChange}
                    error={errors.confirm_new_password}
                    loading={loading}
                />
            </FormCard>
        </div>
    );
};

export default ChangePasswordForm;
