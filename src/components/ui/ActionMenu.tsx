import { EllipsisVerticalIcon } from "@heroicons/react/24/outline";
import React, { useEffect, useRef, useState } from "react";
import Button from "./Button";

interface ActionMenuProps {
    actions: (
        | {
              label: string;
              icon?: React.ReactNode;
              onClick: () => void;
              danger?: boolean;
          }
        | {
              label: string;
              icon?: React.ReactNode;
              render: () => React.ReactNode;
              danger?: boolean;
          }
        | false
    )[];
}

const ActionMenu: React.FC<ActionMenuProps> = ({ actions }) => {
    const [open, setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Filter out false values
    const validActions = actions.filter(Boolean) as (
        | {
              label: string;
              icon?: React.ReactNode;
              onClick: () => void;
              danger?: boolean;
          }
        | {
              label: string;
              icon?: React.ReactNode;
              render: () => React.ReactNode;
              danger?: boolean;
          }
    )[];

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Jangan render jika tidak ada actions
    if (validActions.length === 0) {
        return null;
    }

    return (
        <div className="relative inline-block" ref={menuRef}>
            <Button
                type="button"
                variant="secondary"
                className="flex h-8 w-8 items-center justify-center border-none shadow-none hover:bg-none"
                onClick={() => setOpen(v => !v)}
            >
                <EllipsisVerticalIcon className="h-5 w-5 text-fontprimary" />
            </Button>
            {open && (
                <div className="absolute right-0 z-20 mt-2 w-40 border border-gray-100 bg-white py-2 shadow-lg">
                    {validActions.map((action, idx) =>
                        "render" in action ? (
                            <div
                                key={idx}
                                className={`flex w-full items-center gap-2 rounded-none text-left text-sm hover:bg-gray-100 ${
                                    action.danger ? "text-red-600" : "text-gray-700"
                                }`}
                                onClick={() => setOpen(false)}
                            >
                                {action.render()}
                            </div>
                        ) : (
                            <button
                                key={idx}
                                type="button"
                                className={`flex w-full items-center gap-2 rounded-none text-left text-sm hover:bg-gray-100 ${
                                    action.danger ? "text-red-600" : "text-gray-700"
                                }`}
                                onClick={() => {
                                    setOpen(false);
                                    action.onClick();
                                }}
                            >
                                {action.icon}
                                {action.label}
                            </button>
                        )
                    )}
                </div>
            )}
        </div>
    );
};

export default ActionMenu;
