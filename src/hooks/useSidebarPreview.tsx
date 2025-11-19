import { useState } from "react";

export const useSidebarPreview = <T = unknown,>() => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedData, setSelectedData] = useState<T | null>(null);

    const openSidebar = (data: T) => {
        setSelectedData(data);
        setIsOpen(true);
    };

    const closeSidebar = () => {
        setIsOpen(false);
        setSelectedData(null);
    };

    return {
        isOpen,
        selectedData,
        openSidebar,
        closeSidebar,
    };
};
