import { Skeleton } from "@/components/ui";
import { ChevronDownIcon, ChevronRightIcon, DocumentTextIcon, XMarkIcon } from "@heroicons/react/24/outline";
import React, { useMemo, useState } from "react";
import DropdownInput from "./Dropdown";

type Header = {
    key: string;
    label: string;
    className?: string;
    width?: "auto" | "sm" | "md" | "lg" | "xl" | "action";
    groupable?: boolean;
};

type GroupingState = {
    groupedBy: string[];
    collapsedGroups: Set<string>;
};

type TableProps<T> = {
    headers: Header[];
    data: T[];
    renderRow: (row: T, index: number) => React.ReactNode;
    loading?: boolean;
    skeletonCount?: number;
    scroll?: boolean;
    emptyStateTitle?: string;
    emptyStateDescription?: string;
    containerClassName?: string;
    enableGrouping?: boolean;
    enableLimit?: boolean;
    limitOptions?: Array<{ value: string; label: string }>;
    currentLimit?: string;
    onLimitChange?: (limit: string) => void;
};

const Table = <T extends object>({
    headers,
    data,
    renderRow,
    loading = false,
    skeletonCount = 8,
    scroll = false,
    emptyStateTitle = "No data available",
    emptyStateDescription = "There are no records to display at the moment.",
    containerClassName = "",
    enableGrouping = false,
    enableLimit = false,
    limitOptions = [
        { value: "20", label: "20" },
        { value: "40", label: "40" },
        { value: "60", label: "60" },
        { value: "80", label: "80" },
        { value: "100", label: "100 " },
    ],
    currentLimit,
    onLimitChange,
}: TableProps<T>) => {
    const [groupingState, setGroupingState] = useState<GroupingState>({
        groupedBy: [],
        collapsedGroups: new Set(),
    });

    const finalHeaders = useMemo(() => {
        const actionHeaders = headers.filter(h => h.width === "action");
        const otherHeaders = headers.filter(h => h.width !== "action");
        return [...otherHeaders, ...actionHeaders];
    }, [headers]);

    const groupableHeaders = useMemo(() => finalHeaders.filter(h => h.groupable !== false && h.width !== "action"), [finalHeaders]);

    const availableHeaders = useMemo(
        () => groupableHeaders.filter(h => !groupingState.groupedBy.includes(h.key)),
        [groupableHeaders, groupingState.groupedBy]
    );

    const groupedData = useMemo(() => {
        if (!groupingState.groupedBy.length || !data.length) {
            return { ungrouped: data };
        }

        const groupData = (items: T[], groupKeys: string[], level = 0): Record<string, T[]> | Record<string, unknown> | T[] => {
            if (level >= groupKeys.length) {
                return items;
            }

            const currentGroupKey = groupKeys[level];
            const groups = items.reduce(
                (acc, item) => {
                    const groupValue = String((item as Record<string, unknown>)[currentGroupKey] || "Ungrouped");
                    if (!acc[groupValue]) {
                        acc[groupValue] = [];
                    }
                    acc[groupValue].push(item);
                    return acc;
                },
                {} as Record<string, T[]>
            );

            if (level < groupKeys.length - 1) {
                const result = {} as Record<string, unknown>;
                Object.entries(groups).forEach(([key, value]) => {
                    result[key] = groupData(value, groupKeys, level + 1);
                });
                return result;
            }

            return groups;
        };

        return groupData(data, groupingState.groupedBy);
    }, [data, groupingState.groupedBy]);

    const getColumnWidth = (width?: string) => {
        switch (width) {
            case "sm":
                return "w-20";
            case "md":
                return "w-32";
            case "lg":
                return "w-48";
            case "xl":
                return "w-64";
            case "action":
                return "w-16";
            default:
                return "w-auto";
        }
    };

    const injectRowStyling = (rowNode: React.ReactNode, index: number, indentLevel = 0) => {
        if (React.isValidElement(rowNode) && rowNode.type === "tr") {
            const rowElement = rowNode as React.ReactElement<React.HTMLProps<HTMLTableRowElement>>;
            let children = React.Children.toArray(rowElement.props.children);

            children = children.map((child, cellIndex) => {
                if (React.isValidElement(child) && child.type === "td") {
                    const header = finalHeaders[cellIndex];
                    const tdElement = child as React.ReactElement<React.HTMLProps<HTMLTableCellElement>>;
                    let cellStyle = tdElement.props.style;

                    if (header?.width !== "action") {
                        if (cellIndex === 0 && groupingState.groupedBy.length > 0 && indentLevel > 0) {
                            const baseIndent = (indentLevel - 1) * 16;
                            const iconWidth = 16;
                            const gapAfterIcon = 10;
                            cellStyle = {
                                ...tdElement.props.style,
                                paddingLeft: `${16 + baseIndent + iconWidth + gapAfterIcon}px`,
                            };
                        } else {
                            cellStyle = {
                                ...tdElement.props.style,
                                paddingLeft: "16px",
                            };
                        }
                    }

                    return React.cloneElement(tdElement, {
                        ...tdElement.props,
                        className: [
                            tdElement.props.className,
                            "py-3 lg:py-1 text-xs text-fontprimary h-12",
                            getColumnWidth(header?.width),
                            header?.width === "action" ? "text-end pr-6 sm:pr-12" : "pr-4",
                        ]
                            .filter(Boolean)
                            .join(" "),
                        style: cellStyle,
                    });
                }
                return child;
            });

            return React.cloneElement(
                rowElement,
                {
                    ...rowElement.props,
                    className: [rowElement.props.className, "hover:bg-gray-100/50"].filter(Boolean).join(" "),
                    key: rowNode.key ?? `grouped-${indentLevel}-${index}`,
                },
                children
            );
        }
        return rowNode;
    };

    const addGroupBy = (headerKey: string) => {
        if (!enableGrouping || groupingState.groupedBy.includes(headerKey)) return;

        setGroupingState(prev => ({
            ...prev,
            groupedBy: [...prev.groupedBy, headerKey],
            collapsedGroups: new Set(),
        }));
    };

    const removeGroupBy = (headerKey: string) => {
        setGroupingState(prev => ({
            ...prev,
            groupedBy: prev.groupedBy.filter(key => key !== headerKey),
            collapsedGroups: new Set(),
        }));
    };

    const toggleGroupCollapse = (groupPath: string) => {
        setGroupingState(prev => {
            const newCollapsed = new Set(prev.collapsedGroups);
            if (newCollapsed.has(groupPath)) {
                newCollapsed.delete(groupPath);
            } else {
                newCollapsed.add(groupPath);
            }
            return {
                ...prev,
                collapsedGroups: newCollapsed,
            };
        });
    };

    const clearAllGrouping = () => {
        setGroupingState({
            groupedBy: [],
            collapsedGroups: new Set(),
        });
    };

    const renderGroupedData = (groupData: T[] | Record<string, unknown>, level = 0, parentPath = ""): React.ReactNode[] => {
        if (Array.isArray(groupData)) {
            return groupData.map((row, index) => {
                const rowNode = renderRow(row, index);
                return injectRowStyling(rowNode, index, level);
            });
        }

        const results: React.ReactNode[] = [];

        Object.entries(groupData).forEach(([groupKey, groupValue]) => {
            const currentPath = parentPath ? `${parentPath}>${groupKey}` : groupKey;
            const isCollapsed = groupingState.collapsedGroups.has(currentPath);
            const isGrouped = groupingState.groupedBy.length > 0;

            if (isGrouped && level < groupingState.groupedBy.length) {
                const groupLabel = finalHeaders.find(h => h.key === groupingState.groupedBy[level])?.label || "Unknown";
                const paddingLeft = level > 0 ? level * 16 : 0;

                results.push(
                    <tr
                        key={`group-${currentPath}-${level}`}
                        className={` ${level === 0 ? "border-t-2 border-gray-300 bg-gray-100" : "border-t border-gray-100 bg-white"} `}
                    >
                        <td colSpan={finalHeaders.length} className="px-0 py-0">
                            <button
                                onClick={() => toggleGroupCollapse(currentPath)}
                                className="flex w-full items-center gap-1 px-2 py-2 text-left transition-colors hover:bg-gray-50 focus:outline-none sm:gap-2 sm:px-4 sm:py-3 lg:py-2"
                                style={{ paddingLeft: `${8 + paddingLeft}px` }}
                            >
                                <span className="flex-shrink-0 text-gray-500">
                                    {isCollapsed ? (
                                        <ChevronRightIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                                    ) : (
                                        <ChevronDownIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                                    )}
                                </span>
                                <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                                    <span
                                        className={`flex-shrink-0 text-xs font-medium uppercase tracking-wide text-gray-500 ${level === 0 ? "text-gray-600" : ""} `}
                                    >
                                        {groupLabel}:
                                    </span>
                                    <span
                                        className={`min-w-0 truncate ${
                                            level === 0
                                                ? "text-xs font-semibold text-gray-900 sm:text-sm"
                                                : level === 1
                                                  ? "text-xs font-medium text-gray-800 sm:text-sm"
                                                  : "text-xs text-gray-700 sm:text-sm"
                                        } `}
                                        title={groupKey}
                                    >
                                        {groupKey}
                                    </span>
                                </div>
                            </button>
                        </td>
                    </tr>
                );
            }

            if (!isCollapsed) {
                const childResults = renderGroupedData(groupValue as T[] | Record<string, unknown>, level + 1, currentPath);
                results.push(...childResults);
            }
        });

        return results;
    };

    return (
        <div className={`mt-6 ${containerClassName}`}>
            {/* Combined Controls: Group By and Limit */}
            {(enableGrouping || (enableLimit && onLimitChange)) && (
                <div className="mb-4 flex flex-col gap-4">
                    {/* Group By Section */}
                    {enableGrouping && (
                        <div className="flex flex-col gap-2">
                            {/* Active Groups Display */}
                            {groupingState.groupedBy.length > 0 && (
                                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                                    <div className="flex flex-col gap-3">
                                        {/* Mobile Layout: Header with Grouped by and Clear All */}
                                        <div className="flex items-center justify-between sm:hidden">
                                            <span className="flex-shrink-0 text-xs font-medium text-gray-600">Grouped by:</span>
                                            <button
                                                onClick={clearAllGrouping}
                                                className="flex-shrink-0 text-xs font-medium text-gray-600 hover:text-gray-900 focus:outline-none"
                                            >
                                                Clear All
                                            </button>
                                        </div>
                                        {/* Mobile Tags container */}
                                        <div className="grid grid-cols-2 gap-2 sm:hidden">
                                            {groupingState.groupedBy.map(groupKey => {
                                                const header = finalHeaders.find(h => h.key === groupKey);
                                                return (
                                                    <div
                                                        key={groupKey}
                                                        className="flex w-full items-center justify-between gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700"
                                                    >
                                                        <span className="flex-1 truncate" title={header?.label}>
                                                            {header?.label}
                                                        </span>
                                                        <button
                                                            onClick={() => removeGroupBy(groupKey)}
                                                            className="flex-shrink-0 rounded p-0.5 transition-colors hover:bg-gray-100 focus:outline-none"
                                                        >
                                                            <XMarkIcon className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {/* Desktop Layout: Active Groups */}
                                        <div className="hidden gap-4 sm:flex sm:flex-row sm:items-center sm:justify-between">
                                            <div className="flex flex-row items-center gap-3">
                                                <span className="flex-shrink-0 text-xs font-medium text-gray-600">Grouped by:</span>
                                                <div className="flex flex-wrap gap-2">
                                                    {groupingState.groupedBy.map(groupKey => {
                                                        const header = finalHeaders.find(h => h.key === groupKey);
                                                        return (
                                                            <div
                                                                key={groupKey}
                                                                className="flex w-auto min-w-0 items-center justify-between gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700"
                                                            >
                                                                <span className="flex-none truncate" title={header?.label}>
                                                                    {header?.label}
                                                                </span>
                                                                <button
                                                                    onClick={() => removeGroupBy(groupKey)}
                                                                    className="flex-shrink-0 rounded p-0.5 transition-colors hover:bg-gray-100 focus:outline-none"
                                                                >
                                                                    <XMarkIcon className="h-3 w-3" />
                                                                </button>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                            <button
                                                onClick={clearAllGrouping}
                                                className="flex-shrink-0 text-xs font-medium text-gray-600 hover:text-gray-900 focus:outline-none"
                                            >
                                                Clear All
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Group Selection & Limit Dropdown (always together, always horizontal on desktop) */}
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                {/* Group Selection */}
                                {availableHeaders.length > 0 && (
                                    <div className="space-y-2 sm:space-y-0">
                                        <span className="text-sm font-medium text-gray-600 sm:hidden">Group by:</span>
                                        <div className="grid grid-cols-2 gap-2 sm:hidden">
                                            {availableHeaders.map(header => (
                                                <button
                                                    key={header.key}
                                                    onClick={() => addGroupBy(header.key)}
                                                    className="w-full truncate rounded-md border border-gray-200 bg-white px-3 py-2 text-left text-xs text-gray-700 transition-colors hover:border-blue-300 hover:bg-gray-50 focus:outline-none"
                                                    title={header.label}
                                                >
                                                    {header.label}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="hidden sm:flex sm:items-center sm:gap-3">
                                            <div className="flex flex-wrap gap-2">
                                                {availableHeaders.map(header => (
                                                    <button
                                                        key={header.key}
                                                        onClick={() => addGroupBy(header.key)}
                                                        className="truncate rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 transition-colors hover:border-blue-300 hover:bg-gray-50 focus:outline-none"
                                                        title={header.label}
                                                    >
                                                        {header.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Limit Section - always at right */}
                                {enableLimit && onLimitChange && (
                                    <div className="flex items-center gap-2 sm:ml-auto">
                                        <DropdownInput
                                            id="limit-selector"
                                            value={currentLimit || ""}
                                            onChange={e => onLimitChange(e.target.value)}
                                            options={limitOptions.map(opt => ({ ...opt, label: opt.label }))}
                                            placeholder="20"
                                            defaultLabel="20"
                                            noEmptyOption={true}
                                            className="min-w-[80px] sm:min-w-[120px]"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

            <div className="overflow-visible rounded-lg border border-gray-200/60 bg-white shadow-sm">
                <div className={scroll ? "overflow-x-auto" : ""}>
                    <table className="min-w-full">
                        <thead className="bg-gray-200">
                            <tr>
                                {finalHeaders.map((header, index) => (
                                    <th
                                        key={header.key}
                                        scope="col"
                                        className={`px-2 py-3 text-left text-xs font-semibold uppercase tracking-wider text-fontprimary sm:px-4 sm:py-4 ${getColumnWidth(
                                            header.width
                                        )} ${header.className ?? ""} ${header.width === "action" ? "pr-3 text-end sm:pr-6 lg:pr-12" : ""} ${
                                            index === 0 ? "rounded-tl-lg" : ""
                                        } ${index === finalHeaders.length - 1 ? "rounded-tr-lg" : ""} `}
                                    >
                                        {header.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-200 bg-white">
                            {loading ? (
                                Array.from({ length: skeletonCount }).map((_, rowIndex) => (
                                    <tr key={`skeleton-${rowIndex}`} className="hover:bg-gray-100/50">
                                        {finalHeaders.map((header, colIndex) => (
                                            <td
                                                key={`skeleton-cell-${rowIndex}-${colIndex}`}
                                                className={`px-2 py-3 sm:px-4 sm:py-4 ${getColumnWidth(header.width)} ${
                                                    header.width === "action" ? "pr-3 text-end sm:pr-6 lg:pr-12" : ""
                                                } `}
                                            >
                                                {header.width === "action" ? (
                                                    <div className="flex justify-end">
                                                        <Skeleton className="h-4 w-4 sm:h-6 sm:w-6" />
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center space-x-2 sm:space-x-3">
                                                        {colIndex === 0 && <Skeleton className="h-6 w-6 flex-shrink-0 sm:h-8 sm:w-8" />}
                                                        <div className="flex-1 space-y-1">
                                                            <Skeleton className="h-3 w-full rounded sm:h-4" />
                                                            {colIndex === 0 && <Skeleton className="h-2 w-2/3 rounded sm:h-3" />}
                                                        </div>
                                                    </div>
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : data.length === 0 ? (
                                <tr>
                                    <td colSpan={finalHeaders.length} className="rounded-b-lg px-4 py-12 sm:py-20">
                                        <div className="text-center">
                                            <div className="mb-4 inline-flex size-12 items-center justify-center text-accent-active sm:size-16">
                                                <DocumentTextIcon />
                                            </div>
                                            <h3 className="text-base font-semibold text-accent-active sm:text-lg">{emptyStateTitle}</h3>
                                            <p className="mx-auto max-w-sm text-xs leading-relaxed text-gray-500 sm:text-sm">
                                                {emptyStateDescription}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : Object.keys(groupedData).length > 0 ? (
                                renderGroupedData(groupedData)
                            ) : null}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Table;
