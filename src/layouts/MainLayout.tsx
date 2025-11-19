// import Sidebar from "@/components/navigation/Sidebar";
import Sidebar from "@/components/navigation/Sidebar";
import Topnav from "@/components/navigation/Topnav";
import React, { useState } from "react";
import { Toaster } from "react-hot-toast";

export default function MainLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen">
            <Toaster
                position="top-center"
                toastOptions={{
                    duration: 3000,
                    style: {
                        fontSize: "0.8rem",
                        background: "rgba(34, 197, 94, 0.9)", // default green with transparency
                        color: "#ffffff",
                        backdropFilter: "blur(4px)",
                    },
                    success: {
                        iconTheme: {
                            primary: "#22c55e",
                            secondary: "#ffffff",
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: "#ef4444",
                            secondary: "#ffffff",
                        },
                        style: {
                            background: "rgba(239, 68, 68, 0.9)", // red-500 transparan
                        },
                    },
                }}
            />
            <div className="print:hidden">
                <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
            </div>
            <div className="flex flex-1 flex-col lg:ml-64 print:ml-0 print:block">
                <div className="print:hidden">
                    <Topnav setSidebarOpen={setSidebarOpen} />
                </div>
                <main className="min-h-screen flex-1 overflow-y-auto print:min-h-0 print:overflow-visible print:p-0">{children}</main>
            </div>
        </div>
    );
}
