/**
 * URL Search Params Helpers
 * Utilities for managing URL search parameters in list pages
 */

import { Dispatch, SetStateAction } from "react";

/**
 * Handle search functionality
 * Creates new URLSearchParams with search term, preserving other params like limit
 */
export const createSearchHandler = (search: string, searchParams: URLSearchParams, setSearchParams: (params: URLSearchParams) => void) => {
    return () => {
        const params = new URLSearchParams(searchParams);
        if (search.trim()) {
            params.set("search", search.trim());
        } else {
            params.delete("search");
        }
        // Reset to page 1 when searching
        params.set("page", "1");
        setSearchParams(params);
    };
};

/**
 * Handle clear search functionality
 * Clears search input and resets URL params, preserving limit
 */
export const createClearHandler = (
    setSearch: Dispatch<SetStateAction<string>>,
    searchParams: URLSearchParams,
    setSearchParams: (params: URLSearchParams) => void
) => {
    return () => {
        setSearch("");
        const params = new URLSearchParams(searchParams);
        params.delete("search");
        params.set("page", "1");
        setSearchParams(params);
    };
};

/**
 * Handle page change functionality
 * Updates page parameter in existing URLSearchParams
 */
export const createPageChangeHandler = (searchParams: URLSearchParams, setSearchParams: (params: URLSearchParams) => void) => {
    return (page: number) => {
        const params = new URLSearchParams(searchParams);
        params.set("page", page.toString());
        setSearchParams(params);
    };
};

/**
 * Handle keyboard enter press for search
 * Calls search handler when Enter is pressed
 */
export const createKeyPressHandler = (handleSearch: () => void) => {
    return (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleSearch();
        }
    };
};

/**
 * Handle limit change functionality
 * Updates limit parameter and resets to page 1
 */
export const createLimitChangeHandler = (searchParams: URLSearchParams, setSearchParams: (params: URLSearchParams) => void) => {
    return (limit: string) => {
        const params = new URLSearchParams(searchParams);
        params.set("limit", limit);
        params.set("page", "1"); // Reset to first page when limit changes
        setSearchParams(params);
    };
};
