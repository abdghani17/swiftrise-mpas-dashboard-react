import { ActionMenu, Button, Input, Pagination, Table } from "@/components/ui";
import { usePermissions } from "@/hooks/usePermissions";
import MainLayout from "@/layouts/MainLayout";
import {
    createClearHandler,
    createKeyPressHandler,
    createLimitChangeHandler,
    createPageChangeHandler,
    createSearchHandler,
} from "@/lib/utils/urlSearchUtils";
import { useMachineBrandList } from "@/pages/machine-brand/hooks/useMachineBrands";
import { MagnifyingGlassIcon, PencilIcon, PlusIcon } from "@heroicons/react/24/outline";
import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

type PageWithLayout = React.FC & {
    layout?: (page: React.ReactNode) => React.ReactNode;
};

const MachineBrandList: PageWithLayout = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState(searchParams.get("search") || "");

    const { machineBrand, loading, error } = useMachineBrandList(searchParams);
    const { canCreate, canUpdate } = usePermissions();
    const hasAnyAction = canUpdate("multiparts_machine_brands");

    // Create handlers using helper functions
    const handleClear = createClearHandler(setSearch, searchParams, setSearchParams);
    const handleSearch = createSearchHandler(search, searchParams, setSearchParams);
    const handlePageChange = createPageChangeHandler(searchParams, setSearchParams);
    const handleKeyPress = createKeyPressHandler(handleSearch);
    const handleLimitChange = createLimitChangeHandler(searchParams, setSearchParams);

    const headers = [
        { key: "brand", label: "Brand", width: "xl" as const },
        ...(hasAnyAction ? [{ key: "action", label: "Action", width: "action" as const }] : []),
    ];

    return (
        <div className="h-full w-full bg-primary-foreground p-4">
            <div className="max-w-screen-4xl mx-auto h-full w-full rounded-md bg-primary p-4">
                <div className="flex h-full flex-col px-4 sm:px-6 lg:px-8">
                    <div className="flex w-full flex-col items-end justify-end gap-4 sm:w-auto sm:flex-row">
                        <div className="flex w-full flex-auto items-center justify-center sm:w-auto sm:items-start sm:justify-start">
                            <h1 className="text-xl font-semibold text-gray-900">Machine Brands</h1>
                        </div>
                        {canCreate("multiparts_machine_brands") && (
                            <Link to="/machine-brands/add" className="w-full sm:w-auto">
                                <Button variant="add" iconPosition="left" icon={<PlusIcon />} className="w-full sm:w-auto">
                                    Add Brand
                                </Button>
                            </Link>
                        )}
                    </div>

                    <div className="mt-4 flex flex-col justify-end gap-4 sm:flex-row sm:items-center">
                        <Input
                            id="search"
                            placeholder="Search brand..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            onKeyPress={handleKeyPress}
                            isSearch
                            onClear={handleClear}
                        />
                        <Button variant="search" icon={<MagnifyingGlassIcon />} onClick={handleSearch}></Button>
                    </div>

                    {error && (
                        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-4">
                            <p className="text-red-600">{error}</p>
                        </div>
                    )}

                    <Table
                        headers={headers}
                        data={machineBrand?.data?.machine_brands || []}
                        loading={loading}
                        enableLimit={true}
                        currentLimit={searchParams.get("limit") || "20"}
                        onLimitChange={handleLimitChange}
                        renderRow={brand => (
                            <tr key={brand.id}>
                                <td className="px-6 py-4 text-sm text-gray-900">{brand.name}</td>
                                {hasAnyAction && (
                                    <td className="px-6 py-4 text-sm">
                                        <ActionMenu
                                            actions={[
                                                canUpdate("multiparts_machine_brands") && {
                                                    label: "Edit",
                                                    icon: <PencilIcon className="size-5" />,
                                                    render: () => (
                                                        <Link
                                                            to={`/machine-brands/${brand.id}/edit`}
                                                            className="hover:text-accent-activehover flex w-full items-center gap-2 px-3 py-2 text-accent-active"
                                                            title={`Edit ${brand.name}`}
                                                        >
                                                            <PencilIcon className="size-5" />
                                                            Edit
                                                        </Link>
                                                    ),
                                                },
                                            ].filter(Boolean)}
                                        />
                                    </td>
                                )}
                            </tr>
                        )}
                        emptyStateTitle={search ? "Search not found." : "No data available."}
                    />

                    <div className="mt-auto border-gray-200 pt-6">
                        <Pagination
                            currentPage={machineBrand?.metadata?.current_page ?? 1}
                            lastPage={machineBrand?.metadata?.last_page ?? 1}
                            onPageChange={handlePageChange}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

MachineBrandList.layout = (page: React.ReactNode) => <MainLayout>{page}</MainLayout>;

export default MachineBrandList;
