import React from "react";

const PongPage: React.FC = () => {
    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#f9fafb",
            }}
        >
            <span
                className="animate-bounce text-6xl font-bold tracking-widest text-accent-active"
                style={{
                    animation: "pong-bounce 1s infinite alternate",
                }}
            >
                PONG
            </span>
            <style>
                {`
          @keyframes pong-bounce {
            0% { transform: translateY(0); }
            100% { transform: translateY(-30px); }
          }
        `}
            </style>
        </div>
    );
};

export default PongPage;
