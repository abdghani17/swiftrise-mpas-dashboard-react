import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { yupResolver } from "@hookform/resolvers/yup";
import React from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import { Button, LoadingOverlay, Tabs } from "@/components/ui";
import MainLayout from "@/layouts/MainLayout";
import { handleApiError, setApiErrorsToForm } from "@/lib/utils/apiErrorUtils";
import MachineBrandForm from "@/pages/machine-brand/components/MachineBrandForm";
import { useMachineBrandDetail, useUpdateMachineBrand } from "@/pages/machine-brand/hooks/useMachineBrands";
import { MachineBrandFormData, machineBrandSchema } from "@/pages/machine-brand/schemas/MachineBrand";

type PageWithLayout = React.FC & {
    layout?: (page: React.ReactNode) => React.ReactNode;
};

const MachineBrandUpdatePage: PageWithLayout = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { brandDetail, loading: isLoading } = useMachineBrandDetail(id);
    const { updateBrand, loading: isSubmitting } = useUpdateMachineBrand();

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        reset,
    } = useForm<MachineBrandFormData>({
        resolver: yupResolver(machineBrandSchema),
    });

    // Load brand data on mount
    React.useEffect(() => {
        if (brandDetail) {
            reset(brandDetail.data.machine_brand); // Set form data
        }
    }, [brandDetail, reset]);

    const onSubmit = async (data: MachineBrandFormData) => {
        if (!id) return;

        const TOAST_ID = "submit-toast";

        try {
            await updateBrand(id, data);
            navigate("/machine-brands");
            toast.success("Machine Brand updated successfully.", {
                id: TOAST_ID,
            });
        } catch (error: unknown) {
            toast.error("Failed to update Machine Brand. Please check your input.", {
                id: TOAST_ID,
            });

            // Handle API validation errors
            const { message, validationErrors: apiErrors } = handleApiError(error);

            if (message) {
                toast.error(message, { id: TOAST_ID });
            }

            // Set API validation errors to form
            setApiErrorsToForm<MachineBrandFormData>(apiErrors, setError);
        }
    };

    const tabsConfig = [
        {
            key: "brand",
            label: "Brand",
            content: <MachineBrandForm register={register} errors={errors} loading={isLoading} />,
        },
    ];

    // Show loading state while fetching data
    if (isLoading) {
        return <LoadingOverlay text="Loading data..." />;
    }

    return (
        <div className="h-full w-full bg-primary-foreground p-4">
            <form onSubmit={handleSubmit(onSubmit)} className="max-w-screen-4xl mx-auto h-full w-full rounded-md bg-primary p-4">
                <h1 className="mb-8 justify-center text-center text-xl font-semibold text-gray-900 sm:mb-2">Update Machine Brand</h1>
                <div className="my-4 flex items-center justify-between">
                    <Link to="/machine-brands">
                        <Button icon={<ChevronLeftIcon />} variant="prev">
                            Back
                        </Button>
                    </Link>
                    <Button variant="primary" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Updating..." : "Update Data"}
                    </Button>
                    {isSubmitting && <LoadingOverlay />}
                </div>
                <Tabs tabs={tabsConfig} />
            </form>
        </div>
    );
};

MachineBrandUpdatePage.layout = (page: React.ReactNode) => <MainLayout>{page}</MainLayout>;

export default MachineBrandUpdatePage;
