import { Button, ErrorAlert, Input } from "@/components/ui";
import { useAuthContext } from "@/lib";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

interface PasswordFormData {
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
}

interface PasswordError {
    current_password?: string;
    new_password?: string;
    new_password_confirmation?: string;
    general?: string;
}

const ForceChangePasswordPageNew: React.FC = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuthContext();

    const [data, setData] = useState<PasswordFormData>({
        current_password: "",
        new_password: "",
        new_password_confirmation: "",
    });

    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<PasswordError>({});

    const clearErrors = () => setErrors({});

    const validateForm = (): boolean => {
        const newErrors: PasswordError = {};

        if (!data.current_password) {
            newErrors.current_password = "Current password is required";
        }

        if (!data.new_password) {
            newErrors.new_password = "New password is required";
        } else if (data.new_password.length < 8) {
            newErrors.new_password = "New password must be at least 8 characters";
        }

        if (!data.new_password_confirmation) {
            newErrors.new_password_confirmation = "Password confirmation is required";
        } else if (data.new_password !== data.new_password_confirmation) {
            newErrors.new_password_confirmation = "Passwords do not match";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setProcessing(true);
        clearErrors();

        try {
            // Simulate API call for password change
            const response = await fetch(`${import.meta.env.VITE_APP_RBAC_USER_API_BASE_URL}/v1/auth/force-change-password`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                // Password changed successfully, redirect to home
                navigate("/login", {
                    state: { message: "Password changed successfully!" },
                });
            } else {
                const errorData = await response.json();
                setErrors({
                    general: errorData.message || "Failed to change password",
                });
            }
        } catch {
            setErrors({
                general: "Network error. Please try again.",
            });
        } finally {
            setProcessing(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <div className="flex min-h-screen flex-col justify-center bg-gray-50 py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center">
                    <img
                        src="/images/logo-mpa.png"
                        alt="Multi Power Aditama"
                        className="h-12 w-auto"
                        onError={e => {
                            e.currentTarget.src =
                                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 24 24' fill='none' stroke='%23374151' stroke-width='1.5'%3E%3Cpath d='M12 2L2 7l10 5 10-5-10-5z'/%3E%3Cpath d='M2 17l10 5 10-5'/%3E%3Cpath d='M2 12l10 5 10-5'/%3E%3C/svg%3E";
                        }}
                    />
                </div>
                <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">Change Your Password</h2>
                <p className="mt-2 text-center text-sm text-gray-600">Hello {user?.name}, you need to change your password before continuing.</p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white px-4 py-8 shadow sm:rounded-lg sm:px-10">
                    {errors.general && (
                        <div className="mb-6">
                            <ErrorAlert message={errors.general} variant="warning" onClose={clearErrors} />
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <Input
                                id="current_password"
                                name="current_password"
                                type="password"
                                label="Current Password"
                                placeholder="Enter your current password"
                                value={data.current_password}
                                onChange={e =>
                                    setData({
                                        ...data,
                                        current_password: e.target.value,
                                    })
                                }
                                error={errors.current_password}
                                required
                            />
                        </div>

                        <div>
                            <Input
                                id="new_password"
                                name="new_password"
                                type="password"
                                label="New Password"
                                placeholder="Enter your new password"
                                value={data.new_password}
                                onChange={e =>
                                    setData({
                                        ...data,
                                        new_password: e.target.value,
                                    })
                                }
                                error={errors.new_password}
                                showPasswordToggle
                                required
                            />
                        </div>

                        <div>
                            <Input
                                id="new_password_confirmation"
                                name="new_password_confirmation"
                                type="password"
                                label="Confirm New Password"
                                placeholder="Confirm your new password"
                                value={data.new_password_confirmation}
                                onChange={e =>
                                    setData({
                                        ...data,
                                        new_password_confirmation: e.target.value,
                                    })
                                }
                                error={errors.new_password_confirmation}
                                required
                            />
                        </div>

                        <div className="flex gap-4">
                            <Button type="submit" variant="primary" className="flex-1" disabled={processing}>
                                {processing ? "Changing Password..." : "Change Password"}
                            </Button>

                            <Button type="button" variant="secondary" onClick={handleLogout} disabled={processing}>
                                Logout
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ForceChangePasswordPageNew;
