import React from "react";

interface SkeletonProps {
    className?: string;
}

const Skeleton: React.FC<SkeletonProps> = ({ className }) => {
    return (
        <div
            className={`animate-pulse bg-gray-300 ${className}`}
            style={{
                transition: "background-color 0.3s ease-in-out",
                animation: "pulse 1.5s infinite",
            }}
        />
    );
};

export default Skeleton;
