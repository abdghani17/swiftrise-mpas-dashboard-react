import { Routes } from "react-router-dom";

// Import routes directly from feature modules
import { authRoutes } from "@/routes/auth";
import { dashboardRoutes } from "@/routes/dashboard";
import { errorRoutes } from "@/routes/error";
import { MachineBrandRoutes } from "@/routes/machine-brand";
import { utilityRoutes } from "@/routes/utility";

// Import route utilities
import { createPermissionRoutes, createRoutesFromConfig } from "@/routes/index";

function App() {
    return (
        <div className="App">
            <Routes>
                {/* Utility routes (healthcheck, ping) - public access */}
                {createRoutesFromConfig(utilityRoutes)}

                {/* Authentication routes - mixed public/protected */}
                {createRoutesFromConfig(authRoutes)}

                {/* Dashboard routes */}
                {createRoutesFromConfig(dashboardRoutes)}

                {/* Protected feature routes */}
                {createPermissionRoutes(MachineBrandRoutes)}

                {/* Error handling routes - catch-all (must be last) */}
                {createRoutesFromConfig(errorRoutes)}
            </Routes>
        </div>
    );
}

export default App;
