import { Button, ErrorAlert, Input } from "@/components/ui";
import { useAuth } from "@/lib/auth/useAuth";
import { LoginForm } from "@/pages/auth/types/LoginForm";
import { LoginPageGuard } from "@/routes/guard/LoginPageGuard";
import React, { useState } from "react";
import { useForm } from "react-hook-form";

const LoginPage: React.FC = () => {
    const { login } = useAuth();
    const [processing, setProcessing] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    const [lastLoginData, setLastLoginData] = useState<LoginForm>({
        email: "",
        password: "",
    });

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        clearErrors,
        watch,
    } = useForm<LoginForm>({
        defaultValues: { email: "", password: "" },
    });

    const watchFields = watch();

    const isSameAsLast = watchFields.email === lastLoginData.email && watchFields.password === lastLoginData.password;

    const onSubmit = async (data: LoginForm) => {
        setProcessing(true);
        setServerError(null);
        setLastLoginData(data);

        try {
            await login(data);
            // Login success, redirect handled in hook
        } catch (err) {
            setServerError(err instanceof Error ? err.message : "An unexpected error occurred");
            setError("email", {
                message: err instanceof Error ? err.message : "Login failed",
            });
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
            {/* Logo Multi Power - Pojok Kiri Atas */}
            <div className="absolute left-4 top-4 z-20">
                <div className="flex items-center space-x-2 rounded-xl bg-white/80 px-3 py-2 shadow-md backdrop-blur-sm">
                    <div className="flex size-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-full">
                        <img src="/images/logo-mpa.png" alt="Multi Power Aditama" className="size-full object-contain" />
                    </div>
                    <div className="hidden sm:block">
                        <p className="text-xs font-bold text-gray-800">MULTI POWER ADITAMA</p>
                        <p className="text-xs text-gray-600">
                            The <span className="font-bold">Solution</span> for <span className="font-bold">Efficiency</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Decorative Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -left-40 -top-40 h-80 w-80 rounded-full bg-indigo-100/50 blur-3xl"></div>
                <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-purple-100/50 blur-3xl"></div>
                <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100/30 blur-2xl"></div>
            </div>

            {/* Main Container - Centered */}
            <div className="relative mx-auto w-full max-w-md">
                {/* Glass Card */}
                <div className="rounded-3xl border border-white/20 bg-white/70 p-8 shadow-2xl backdrop-blur-xl md:p-12">
                    {/* Logo */}
                    <div className="mb-6 text-center">
                        <img src="" alt="Placeholder Logo" className="mx-auto h-32 w-auto mb-4" />
                        <h1 className="text-3xl font-bold leading-tight text-gray-900 mb-2">
                            Welcome 
                        </h1>
                    </div>

                    <div className="mb-6 text-center">
                        <h2 className="mb-2 text-xl font-bold text-gray-900">Sign in</h2>
                        <p className="text-sm text-gray-600">Please sign in with your email and password</p>
                    </div>

                    {(serverError || errors.email) && (
                        <div className="mb-6">
                            <ErrorAlert
                                message={serverError || errors.email?.message || ""}
                                variant="warning"
                                onClose={() => {
                                    setServerError(null);
                                    clearErrors("email");
                                }}
                            />
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
                        <div className="space-y-5">
                            <div className="group">
                                <Input
                                    label="Email"
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="Enter your email"
                                    {...register("email", {
                                        required: "Email is required",
                                    })}
                                />
                            </div>
                            <div className="group">
                                <Input
                                    label="Password"
                                    id="password"
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    showPasswordToggle
                                    {...register("password", {
                                        required: "Password is required",
                                    })}
                                />
                            </div>
                        </div>

                                <div className="space-y-4">
                                    <Button
                                        type="submit"
                                        variant="login"
                                        className={`group relative w-full overflow-hidden ${
                                            processing || !watchFields.email || !watchFields.password || isSameAsLast
                                                ? "cursor-not-allowed opacity-50"
                                                : "transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
                                        }`}
                                        disabled={processing || !watchFields.email || !watchFields.password || isSameAsLast}
                                    >
                                        <span className="relative z-10">
                                            {processing ? (
                                                <span className="flex items-center justify-center gap-2">
                                                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                                                        <circle
                                                            className="opacity-25"
                                                            cx="12"
                                                            cy="12"
                                                            r="10"
                                                            stroke="currentColor"
                                                            strokeWidth="4"
                                                            fill="none"
                                                        />
                                                        <path
                                                            className="opacity-75"
                                                            fill="currentColor"
                                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                        />
                                                    </svg>
                                                    Signing in...
                                                </span>
                                            ) : (
                                                "Sign in"
                                            )}
                                        </span>
                                    </Button>
                                </div>
                            </form>

                            {/* Divider */}
                            <div className="relative my-8">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-200"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="bg-white/70 px-4 text-gray-500">Connect with us</span>
                                </div>
                            </div>

                            {/* Social Links */}
                            <div className="flex justify-center space-x-4">
                                <a
                                    href="https://www.instagram.com/multipower.id/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group rounded-xl bg-white/50 p-3 shadow-sm backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-white/70 hover:shadow-md"
                                >
                                    <svg
                                        className="h-5 w-5 text-gray-600 transition-colors group-hover:text-pink-600"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                    </svg>
                                </a>

                                <a
                                    href="https://www.youtube.com/@multipower-id"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group rounded-xl bg-white/50 p-3 shadow-sm backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-white/70 hover:shadow-md"
                                >
                                    <svg
                                        className="h-5 w-5 text-fontprimary/60 transition-colors group-hover:text-red-600"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M23.498 6.186a2.994 2.994 0 0 0-2.107-2.117C19.222 3.5 12 3.5 12 3.5s-7.222 0-9.391.569A2.994 2.994 0 0 0 .502 6.186C0 8.36 0 12 0 12s0 3.64.502 5.814a2.994 2.994 0 0 0 2.107 2.117C4.778 20.5 12 20.5 12 20.5s7.222 0 9.391-.569a2.994 2.994 0 0 0 2.107-2.117C24 15.64 24 12 24 12s0-3.64-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                    </svg>
                                </a>

                                <a
                                    href="https://multipower.co.id/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group rounded-xl bg-white/50 p-3 shadow-sm backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-white/70 hover:shadow-md"
                                >
                                    <svg
                                        className="h-5 w-5 text-gray-600 transition-colors group-hover:text-blue-500"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="2" y1="12" x2="22" y2="12" />
                                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                    </svg>
                                </a>
                            </div>

                            {/* Footer */}
                            <p className="mt-8 text-center text-xs text-gray-500">© 2025 - MULTI POWER GROUP</p>
                        </div>
                    </div>
                </div>
    );
};

export default function LoginPageWithGuard() {
    return (
        <LoginPageGuard>
            <LoginPage />
        </LoginPageGuard>
    );
}
