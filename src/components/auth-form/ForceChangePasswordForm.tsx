import React from "react";
import { FormData } from "../../pages/auth/types/Formdata";
import TextInput from "../ui/Input";

interface ChangePasswordProps {
    formData: FormData;
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    loading?: boolean;
    errors: Record<string, string>;
    className?: string;
}

const ForceChangePasswordForm: React.FC<ChangePasswordProps> = ({ formData, onChange, errors }) => {
    return (
        <div className="w-full max-w-md space-y-4">
            <div className="pb-4 text-center">
                <h1 className="text-xl font-bold md:text-xl">Change Your Password</h1>
            </div>
            <TextInput
                label="Old Password"
                id="old_password"
                type="password"
                name="old_password"
                placeholder="Old Password"
                value={formData.old_password}
                onChange={onChange}
                error={errors.old_password}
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
            />
        </div>
    );
};

export default ForceChangePasswordForm;
