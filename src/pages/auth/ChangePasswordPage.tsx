import ChangePasswordForm from "@/components/auth-form/ChangePasswordForm";
import { LoadingOverlay } from "@/components/ui";
import { useAuthContext } from "@/lib";
import { AuthService } from "@/lib/auth/authService";
import { FormData } from "@/pages/auth/types/Formdata";
import { Errors } from "@/types/Error/ErrorArray";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function ChangePasswordPageNew() {
    const navigate = useNavigate();
    const { user } = useAuthContext();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [validationErrors, setValidationErrors] = useState<Errors>({});
    const [formData, setFormData] = useState<FormData>({
        old_password: "",
        new_password: "",
        confirm_new_password: "",
    });

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = event.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setValidationErrors({});

        try {
            // Map form data to API expected format
            const apiData = {
                current_password: formData.old_password,
                password: formData.new_password,
                password_confirmation: formData.confirm_new_password,
            };

            await AuthService.changePassword(apiData);

            toast.success("Password changed successfully");
            navigate("/dashboard");
        } catch (error: unknown) {
            const axiosError = error as {
                response?: {
                    status?: number;
                    data?: { errors?: Errors; message?: string };
                };
            };

            if (axiosError.response?.status === 422) {
                setValidationErrors(axiosError.response.data?.errors || {});
                toast.error("Please check the form for errors");
            } else if (axiosError.response?.status === 400) {
                toast.error(axiosError.response.data?.message || "Current password is incorrect");
            } else {
                toast.error("Failed to change password. Please try again.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!user) {
        navigate("/login");
        return null;
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
            {isSubmitting && <LoadingOverlay />}

            <div className="w-full max-w-2xl space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Change Password</h2>
                    <p className="mt-2 text-center text-sm text-gray-600">Please enter your current password and choose a new one</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <ChangePasswordForm formData={formData} onChange={handleInputChange} loading={isSubmitting} errors={validationErrors} />

                    <div className="flex justify-center space-x-4">
                        <button
                            type="button"
                            onClick={() => navigate("/dashboard")}
                            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                        >
                            {isSubmitting ? "Changing..." : "Change Password"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
