import { useEffect, useState } from "react";

export const useResponsivePortal = (breakpoint: number = 1024) => {
    const [shouldUsePortal, setShouldUsePortal] = useState(false);

    useEffect(() => {
        const checkScreenSize = () => {
            setShouldUsePortal(window.innerWidth >= breakpoint);
        };

        // Initial check
        checkScreenSize();

        // Listen untuk resize dengan debounce
        let timeoutId: NodeJS.Timeout;
        const debouncedResize = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(checkScreenSize, 100);
        };

        window.addEventListener("resize", debouncedResize);

        return () => {
            window.removeEventListener("resize", debouncedResize);
            clearTimeout(timeoutId);
        };
    }, [breakpoint]);

    return shouldUsePortal;
};
