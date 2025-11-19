import MainLayout from "@/layouts/MainLayout";
import React from "react";

type ErrorPageProps = {
    statusCode?: number;
    title?: string;
    message?: string;
    description?: string;
};

type PageWithLayout = React.FC<ErrorPageProps> & {
    layout?: (page: React.ReactNode) => React.ReactNode;
};

const ErrorPage: PageWithLayout = ({ statusCode = 500, title, message, description }) => {
    // Default messages
    const defaultTitle =
        title ||
        {
            404: "404 - Not Found",
            500: "500 - Server Error",
            502: "502 - Bad Gateway",
            403: "403 - Unauthorized",
        }[statusCode] ||
        `${statusCode} - Error`;

    const defaultMessage =
        message ||
        {
            404: "The page you are looking for could not be found.",
            500: "An unexpected error occurred on the server.",
            502: "Please wait, service update in progress.",
            403: "You do not have the necessary permissions to access this page.",
        }[statusCode] ||
        "An error occurred.";

    const defaultDescription =
        description ||
        {
            404: "Please check the URL or contact support.",
            500: "Please try again later or contact support.",
            502: "Try again in a few moments.",
            403: "Please contact your administrator if you believe this is a mistake.",
        }[statusCode] ||
        "";

    return (
        <div className="flex h-full w-full items-center justify-center bg-primary-foreground p-4">
            <div className="rounded-md bg-primary p-6 text-center">
                <h1 className="text-3xl font-bold text-red-600">{defaultTitle}</h1>
                <p className="mt-4 text-sm text-fontprimary">{defaultMessage}</p>
                <p className="mt-2 text-sm text-gray-500">{defaultDescription}</p>
            </div>
        </div>
    );
};

ErrorPage.layout = (page: React.ReactNode) => <MainLayout>{page}</MainLayout>;

export default ErrorPage;
