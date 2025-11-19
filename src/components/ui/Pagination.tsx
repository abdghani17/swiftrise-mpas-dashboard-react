import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import React from "react";

interface PaginationProps {
    currentPage: number;
    lastPage: number;
    onPageChange: (page: number, search?: string, filter?: Record<string, string> | string) => void;
    search?: string; // Optional prop untuk search
    filter?: Record<string, string> | string; // Support object atau string untuk backward compatibility
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, lastPage, onPageChange, search = "", filter = {} }) => {
    // Ensure lastPage is at least 1 to always show pagination
    const effectiveLastPage = Math.max(lastPage, 1);
    const effectiveCurrentPage = Math.min(currentPage, effectiveLastPage);
    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= effectiveLastPage && page !== effectiveCurrentPage) {
            onPageChange(page, search, filter);
        }
    };

    const getPageNumbers = () => {
        const pages: (number | "...")[] = [];
        const delta = 2;

        if (effectiveLastPage === 1) {
            return [1]; // Jika hanya ada satu halaman, tampilkan hanya angka "1"
        }

        const range = [];
        for (let i = Math.max(2, effectiveCurrentPage - delta); i <= Math.min(effectiveLastPage - 1, effectiveCurrentPage + delta); i++) {
            range.push(i);
        }

        if (effectiveCurrentPage - delta > 2) {
            pages.push(1, "...");
        } else {
            for (let i = 1; i < Math.max(2, effectiveCurrentPage - delta); i++) {
                pages.push(i);
            }
        }

        pages.push(...range);

        if (effectiveCurrentPage + delta < effectiveLastPage - 1) {
            pages.push("...", effectiveLastPage);
        } else {
            for (let i = Math.min(effectiveLastPage - 1, effectiveCurrentPage + delta) + 1; i <= effectiveLastPage; i++) {
                pages.push(i);
            }
        }

        return pages;
    };

    const pageNumbers = getPageNumbers();

    return (
        <nav className="mt-4 flex items-center justify-between border-t border-gray-200 px-4 sm:px-0">
            {/* Tombol Previous */}
            <div className="-mt-px flex w-0 flex-1">
                <button
                    onClick={() => handlePageChange(effectiveCurrentPage - 1)}
                    disabled={effectiveCurrentPage === 1}
                    className={`inline-flex items-center rounded-none border-t-2 border-transparent pr-1 pt-4 text-sm font-medium ${
                        effectiveCurrentPage === 1
                            ? "pointer-events-none cursor-not-allowed text-gray-300"
                            : "text-gray-500 hover:border-gray-300 hover:text-gray-700"
                    }`}
                >
                    <ChevronLeftIcon aria-hidden="true" className="size-5 text-gray-400" />
                    Previous
                </button>
            </div>

            {/* Nomor Halaman */}
            <div className="hidden md:-mt-px md:flex">
                {pageNumbers.map((page, idx) =>
                    page === "..." ? (
                        <span key={`ellipsis-${idx}`} className="inline-flex items-center px-4 pt-4 text-sm text-gray-500">
                            ...
                        </span>
                    ) : (
                        <button
                            key={page}
                            onClick={() => handlePageChange(page as number)}
                            className={`inline-flex items-center rounded-none border-t-2 px-4 pt-4 text-sm font-medium ${
                                page === effectiveCurrentPage
                                    ? "border-accent-active text-accent-active"
                                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                            }`}
                        >
                            {page}
                        </button>
                    )
                )}
            </div>

            {/* Tombol Next */}
            <div className="-mt-px flex w-0 flex-1 justify-end">
                <button
                    onClick={() => handlePageChange(effectiveCurrentPage + 1)}
                    disabled={effectiveCurrentPage === effectiveLastPage}
                    className={`inline-flex items-center rounded-none border-t-2 border-transparent pl-1 pt-4 text-sm font-medium ${
                        effectiveCurrentPage === effectiveLastPage
                            ? "pointer-events-none cursor-not-allowed text-gray-300"
                            : "text-gray-500 hover:border-gray-300 hover:text-gray-700"
                    }`}
                >
                    Next
                    <ChevronRightIcon aria-hidden="true" className="size-5 text-gray-400" />
                </button>
            </div>
        </nav>
    );
};

export default Pagination;
