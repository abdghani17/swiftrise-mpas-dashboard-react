import React, { ReactNode, useEffect, useState } from "react";
import FormCard from "./CardForm";
import Skeleton from "./Skeleton";

interface TabItem {
    key: string;
    content: ReactNode;
    label?: string; // Optional label
}

interface TabsProps {
    tabs: TabItem[];
    activeTab?: string;
    onTabChange?: (key: string) => void;
    labelFontSize?: string;
    loading?: boolean;
    disabledTabs?: string[]; // Add disabledTabs prop
}

const Tabs: React.FC<TabsProps> = ({
    tabs,
    activeTab: controlledActiveTab,
    onTabChange,
    labelFontSize = "text-xs",
    loading,
    disabledTabs = [], // Initialize with an empty array
}) => {
    const [internalActiveTab, setInternalActiveTab] = useState<string>(tabs[0]?.key || "");

    const isControlled = controlledActiveTab !== undefined;
    const activeTab = isControlled ? controlledActiveTab : internalActiveTab;

    const handleTabClick = (key: string) => {
        if (!isControlled) setInternalActiveTab(key);
        onTabChange?.(key);
    };

    useEffect(() => {
        if (tabs.length === 1) {
            setInternalActiveTab(tabs[0]?.key);
        }
    }, [tabs]);

    if (loading) {
        return <Skeleton className="h-10 w-full rounded-md" />;
    }

    const showTabsHeader = tabs.length > 1;

    return (
        <div>
            {showTabsHeader && (
                <FormCard
                    stacked
                    className="mb-4 w-full max-w-full overflow-x-auto overflow-y-hidden rounded-md border border-none border-accent-light bg-white !p-0 shadow-none"
                >
                    <div className="-mb-px w-full border-b border-gray-200">
                        {/* Container dengan scroll horizontal */}
                        <div className="scrollbar-hide overflow-x-auto">
                            <ul className="flex min-w-max">
                                {tabs.map(tab => (
                                    <li key={tab.key} className="mr-2 flex-shrink-0">
                                        <button
                                            type="button"
                                            className={`inline-block whitespace-nowrap rounded-none border-b-2 bg-transparent px-4 py-4 focus:outline-none ${labelFontSize} ${
                                                activeTab === tab.key
                                                    ? "hover:border-accent-activehover border-accent-active text-accent-active"
                                                    : "border-transparent text-accent hover:border-accent-active hover:text-accent-active"
                                            } ${disabledTabs?.includes(tab.key) ? "border-none hover:border-none" : ""}`}
                                            onClick={() => handleTabClick(tab.key)}
                                            disabled={disabledTabs?.includes(tab.key)}
                                            tabIndex={disabledTabs?.includes(tab.key) ? -1 : 0}
                                            style={
                                                disabledTabs?.includes(tab.key)
                                                    ? {
                                                          opacity: 0.5,
                                                          cursor: "not-allowed",
                                                      }
                                                    : {}
                                            }
                                        >
                                            {tab.label || "Tab"}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Gradient overlay untuk indikasi scroll di mobile */}
                        <div className="pointer-events-none absolute right-0 top-0 h-full w-6 bg-gradient-to-l from-white to-transparent opacity-60 sm:hidden"></div>
                    </div>
                </FormCard>
            )}

            <div className="py-4">
                {tabs.map(tab => (
                    <div
                        key={tab.key}
                        style={{
                            display: activeTab === tab.key || tabs.length === 1 ? "block" : "none",
                        }}
                    >
                        {tab.content}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Tabs;
