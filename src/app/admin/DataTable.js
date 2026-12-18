
"use client";

import { useMemo, useState, useEffect } from "react";
import * as XLSX from "xlsx";

import {
    IconSearch,
    IconChevronDown,
    IconChevronLeft,
    IconChevronRight,
    IconChevronsLeft,
    IconChevronsRight,
    IconArrowUp,
    IconArrowDown,
    IconArrowsSort,
    IconDownload,
    IconFileSpreadsheet,
    IconFilter,
    IconRefresh,
    IconX,
    IconDatabase,
    IconLoader2,
} from "@tabler/icons-react";

export default function DataTable({
    title = "Data Table",
    description = "Manage and view your records.",
    columns = [],
    data = [],
    loading = false,
    filterOptions = [],
    filterKey = "status",
    searchPlaceholder = "Search records...",
    emptyMessage = "No records found.",
    pageSizeOptions = [10, 25, 50, 100],
    defaultPageSize = 10,
    exportFileName = "admin-data",
    exportColumns = [],
    onRefresh,
    toolbarActions,
}) {
    const [sorting, setSorting] = useState({
        id: "",
        desc: false,
    });

    const [globalFilter, setGlobalFilter] = useState("");
    const [activeFilter, setActiveFilter] = useState("");
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(defaultPageSize);
    const [exportMenuOpen, setExportMenuOpen] = useState(false);

    const getValue = (row, column) => {
        if (typeof column.accessorFn === "function") {
            return column.accessorFn(row);
        }

        if (column.accessorKey) {
            return row[column.accessorKey];
        }

        return "";
    };

    const filteredRows = useMemo(() => {
        let result = [...data];

        if (globalFilter.trim()) {
            const search = globalFilter.trim().toLowerCase();

            result = result.filter((row) =>
                Object.entries(row).some(([key, value]) => {
                    if (
                        key === "originalProduct" ||
                        value === null ||
                        value === undefined
                    ) {
                        return false;
                    }

                    if (typeof value === "object") {
                        return JSON.stringify(value)
                            .toLowerCase()
                            .includes(search);
                    }

                    return String(value).toLowerCase().includes(search);
                })
            );
        }

        if (activeFilter) {
            result = result.filter(
                (row) =>
                    String(row[filterKey] ?? "") === String(activeFilter)
            );
        }

        return result;
    }, [data, globalFilter, activeFilter, filterKey]);

    const sortedRows = useMemo(() => {
        if (!sorting.id) return filteredRows;

        const column = columns.find(
            (item) => (item.id || item.accessorKey) === sorting.id
        );

        if (!column) return filteredRows;

        return [...filteredRows].sort((a, b) => {
            const valueA = getValue(a, column);
            const valueB = getValue(b, column);

            if (valueA == null && valueB == null) return 0;
            if (valueA == null) return 1;
            if (valueB == null) return -1;

            let comparison = 0;

            if (
                typeof valueA === "number" &&
                typeof valueB === "number"
            ) {
                comparison = valueA - valueB;
            } else {
                comparison = String(valueA).localeCompare(
                    String(valueB),
                    undefined,
                    {
                        numeric: true,
                        sensitivity: "base",
                    }
                );
            }

            return sorting.desc ? -comparison : comparison;
        });
    }, [filteredRows, sorting, columns]);

    const pageCount = Math.max(
        Math.ceil(sortedRows.length / pageSize),
        1
    );

    const currentPageIndex = Math.min(pageIndex, pageCount - 1);

    useEffect(() => {
        if (pageIndex !== currentPageIndex) {
            setPageIndex(currentPageIndex);
        }
    }, [pageIndex, currentPageIndex]);

    const currentPageRows = useMemo(() => {
        const start = currentPageIndex * pageSize;

        return sortedRows.slice(start, start + pageSize);
    }, [sortedRows, currentPageIndex, pageSize]);

    const hasActiveFilters =
        Boolean(globalFilter) ||
        Boolean(activeFilter) ||
        Boolean(sorting.id);

    const startRecord =
        sortedRows.length > 0
            ? currentPageIndex * pageSize + 1
            : 0;

    const endRecord = Math.min(
        (currentPageIndex + 1) * pageSize,
        sortedRows.length
    );

    const handleSort = (column) => {
        if (column.enableSorting === false) return;

        const id = column.id || column.accessorKey;

        if (!id) return;

        setSorting((previous) => ({
            id,
            desc: previous.id === id ? !previous.desc : false,
        }));

        setPageIndex(0);
    };

    const clearFilters = () => {
        setGlobalFilter("");
        setActiveFilter("");
        setSorting({ id: "", desc: false });
        setPageIndex(0);
    };

    const getExportData = () => {
        return sortedRows.map((row) => {
            const item = {};

            if (exportColumns.length) {
                exportColumns.forEach((column) => {
                    const key =
                        column.key ||
                        column.accessor ||
                        column.accessorKey;

                    const header =
                        column.label ||
                        column.header ||
                        key;

                    if (!key) return;

                    const value =
                        typeof column.accessor === "function"
                            ? column.accessor(row)
                            : row[key];

                    item[header] =
                        value === null || value === undefined
                            ? ""
                            : typeof value === "object"
                                ? JSON.stringify(value)
                                : value;
                });
            } else {
                columns.forEach((column) => {
                    const header =
                        typeof column.header === "string"
                            ? column.header
                            : column.id || column.accessorKey;

                    if (!header) return;

                    const value = getValue(row, column);

                    item[header] =
                        value === null || value === undefined
                            ? ""
                            : typeof value === "object"
                                ? JSON.stringify(value)
                                : value;
                });
            }

            return item;
        });
    };

    const handleExcelExport = () => {
        if (!sortedRows.length) {
            setExportMenuOpen(false);
            return;
        }

        try {
            const exportData = getExportData();

            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();

            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                "Records"
            );

            const safeFileName = String(exportFileName)
                .replace(/[^a-zA-Z0-9-_]/g, "-")
                .replace(/-+/g, "-");

            XLSX.writeFile(
                workbook,
                `${safeFileName || "admin-data"}.xlsx`
            );

            setExportMenuOpen(false);
        } catch (error) {
            console.error("Excel Export Error:", error);
        }
    };

    const renderHeader = (column) => {
        if (typeof column.header === "function") {
            return column.header({});
        }

        return column.header || column.id || column.accessorKey || "";
    };

    const renderCell = (column, row, index) => {
        const value = getValue(row, column);

        if (typeof column.cell === "function") {
            return column.cell({
                row: {
                    original: row,
                    index,
                    id: String(row.id ?? row._id ?? index),
                },
                getValue: () => value,
                renderValue: () => value,
                value,
            });
        }

        if (column.cell !== undefined) {
            return column.cell;
        }

        return value ?? "—";
    };

    const paginationPages = useMemo(() => {
        const total = pageCount;
        const current = currentPageIndex + 1;

        if (total <= 5) {
            return Array.from(
                { length: total },
                (_, index) => index + 1
            );
        }

        if (current <= 3) {
            return [1, 2, 3, 4, "...", total];
        }

        if (current >= total - 2) {
            return [
                1,
                "...",
                total - 3,
                total - 2,
                total - 1,
                total,
            ];
        }

        return [
            1,
            "...",
            current - 1,
            current,
            current + 1,
            "...",
            total,
        ];
    }, [pageCount, currentPageIndex]);

    const goToPage = (page) => {
        setPageIndex(
            Math.max(0, Math.min(page, pageCount - 1))
        );
    };

    return (
        <section className="w-full min-w-0 overflow-hidden rounded-xl border border-[#EAE3DA] bg-white shadow-[0_4px_24px_rgba(35,27,15,0.045)]">

            {/* Header */}

            <div className="flex flex-col gap-3 border-b border-[#F0E8DF] bg-white px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0E3] text-[#F36B0B]">
                        <IconDatabase size={19} stroke={1.9} />
                    </div>

                    <div className="min-w-0">
                        <h2 className="text-[14px] font-extrabold tracking-tight text-[#25211D]">
                            {title}
                        </h2>

                        <p className="mt-0.5 text-[10px] font-medium text-[#91877B]">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
                    {onRefresh && (
                        <button
                            type="button"
                            onClick={onRefresh}
                            disabled={loading}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#F0DCCB] bg-[#FFF9F4] px-3 text-[10px] font-bold text-[#62584D] transition hover:border-[#FF7200]/50 hover:bg-[#FFF0E4] hover:text-[#E96500] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <IconRefresh
                                size={14}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    )}

                    {toolbarActions}

                    <div className="relative">
                        <button
                            type="button"
                            onClick={() =>
                                setExportMenuOpen((value) => !value)
                            }
                            disabled={!sortedRows.length || loading}
                            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#FFD7BC] bg-[#FFF5ED] px-3 text-[10px] font-bold text-[#E96500] transition hover:border-[#FF7200] hover:bg-[#FFEBDD] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                        >
                            <IconDownload size={14} />
                            Export Excel
                            <IconChevronDown size={12} />
                        </button>

                        {exportMenuOpen && (
                            <>
                                <button
                                    type="button"
                                    aria-label="Close export menu"
                                    className="fixed inset-0 z-10 cursor-default"
                                    onClick={() => setExportMenuOpen(false)}
                                />

                                <div className="absolute right-0 top-10 z-20 w-52 overflow-hidden rounded-xl border border-[#EAE3DA] bg-white p-1.5 shadow-xl">
                                    <button
                                        type="button"
                                        onClick={handleExcelExport}
                                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[10px] font-bold text-[#51483E] transition hover:bg-[#FFF2E8] hover:text-[#E96500]"
                                    >
                                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E9F8EF] text-[#198754]">
                                            <IconFileSpreadsheet size={17} />
                                        </span>

                                        <span>
                                            Export as Excel
                                            <span className="mt-0.5 block text-[9px] font-medium text-[#999084]">
                                                {sortedRows.length} filtered records
                                            </span>
                                        </span>
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Search and Filters */}

            <div className="flex flex-col gap-3 border-b border-[#F0E9E1] bg-white px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:max-w-[300px]">
                        <IconSearch
                            size={15}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A49A8D]"
                        />

                        <input
                            type="search"
                            value={globalFilter}
                            onChange={(event) => {
                                setGlobalFilter(event.target.value);
                                setPageIndex(0);
                            }}
                            placeholder={searchPlaceholder}
                            className="h-9 w-full rounded-lg border border-[#E9E1D8] bg-white pl-9 pr-3 text-[11px] font-medium text-[#332E27] outline-none transition placeholder:font-normal placeholder:text-[#AAA196] focus:border-[#FF7200]/70 focus:ring-2 focus:ring-[#FF7200]/10"
                        />
                    </div>

                    {filterOptions.length > 0 && (
                        <div className="relative w-full sm:w-[165px]">
                            <IconFilter
                                size={14}
                                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#E96500]"
                            />

                            <select
                                value={activeFilter}
                                onChange={(event) => {
                                    setActiveFilter(event.target.value);
                                    setPageIndex(0);
                                }}
                                className="h-9 w-full appearance-none rounded-lg border border-[#E9E1D8] bg-white pl-8 pr-8 text-[10px] font-semibold text-[#625B51] outline-none transition focus:border-[#FF7200]/60"
                            >
                                <option value="">All statuses</option>

                                {filterOptions.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            <IconChevronDown
                                size={13}
                                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#948B80]"
                            />
                        </div>
                    )}

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex h-8 items-center gap-1 self-start rounded-lg bg-[#FFF7F0] px-2 text-[10px] font-bold text-[#E96500] transition hover:bg-[#FFEBDD] hover:text-[#BD4D00] sm:self-center"
                        >
                            <IconX size={13} />
                            Clear filters
                        </button>
                    )}
                </div>

                <p className="shrink-0 text-[10px] font-medium text-[#928A7F]">
                    <strong className="font-extrabold text-[#39312A]">
                        {sortedRows.length}
                    </strong>{" "}
                    records found
                </p>
            </div>

            {/* Table */}

            <div className="w-full overflow-x-auto bg-white">
                <table className="w-full min-w-[850px] border-collapse bg-white text-left">
                    <thead>
                        <tr className="border-b border-[#EAEAEA] bg-white">
                            <th className="w-[65px] border-r border-[#EEEEEE] bg-white px-5 py-4 text-[10px] font-extrabold uppercase tracking-[0.1em] text-black">
                                S.No.
                            </th>

                            {columns.map((column, index) => {
                                const columnId =
                                    column.id ||
                                    column.accessorKey ||
                                    String(index);

                                const sortable =
                                    column.enableSorting !== false &&
                                    Boolean(column.id || column.accessorKey);

                                const isSorted = sorting.id === columnId;

                                return (
                                    <th
                                        key={columnId}
                                        style={{
                                            width: column.size
                                                ? `${column.size}px`
                                                : undefined,
                                        }}
                                        className="whitespace-nowrap border-r border-[#EEEEEE] bg-white px-4 py-4 text-[10px] font-extrabold uppercase tracking-[0.1em] text-black last:border-r-0 first:pl-5 last:pr-5"
                                    >
                                        <button
                                            type="button"
                                            disabled={!sortable}
                                            onClick={() => handleSort(column)}
                                            className={`inline-flex items-center gap-1.5 text-black ${
                                                sortable
                                                    ? "cursor-pointer transition hover:text-[#FF7200]"
                                                    : "cursor-default"
                                            }`}
                                        >
                                            {renderHeader(column)}

                                            {sortable && (
                                                <span
                                                    className={
                                                        isSorted
                                                            ? "text-[#FF7200]"
                                                            : "text-[#A3A3A3]"
                                                    }
                                                >
                                                    {isSorted ? (
                                                        sorting.desc ? (
                                                            <IconArrowDown size={13} stroke={2.5} />
                                                        ) : (
                                                            <IconArrowUp size={13} stroke={2.5} />
                                                        )
                                                    ) : (
                                                        <IconArrowsSort size={13} />
                                                    )}
                                                </span>
                                            )}
                                        </button>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F0EBE5] bg-white">
                        {loading ? (
                            Array.from({ length: pageSize > 10 ? 10 : pageSize }).map(
                                (_, index) => (
                                    <tr key={index}>
                                        <td className="border-r border-[#F0EBE5] px-5 py-4">
                                            <div className="h-3 w-5 animate-pulse rounded bg-[#F1ECE6]" />
                                        </td>

                                        {columns.map((column, cellIndex) => (
                                            <td
                                                key={
                                                    column.id ||
                                                    column.accessorKey ||
                                                    cellIndex
                                                }
                                                className="border-r border-[#F0EBE5] px-4 py-4 last:border-r-0"
                                            >
                                                <div className="h-3 w-full max-w-[125px] animate-pulse rounded-md bg-[#F1ECE6]" />
                                            </td>
                                        ))}
                                    </tr>
                                )
                            )
                        ) : currentPageRows.length > 0 ? (
                            currentPageRows.map((row, rowIndex) => {
                                const absoluteIndex =
                                    currentPageIndex * pageSize + rowIndex;

                                const rowId = String(
                                    row.id ?? row._id ?? absoluteIndex
                                );

                                return (
                                    <tr
                                        key={rowId}
                                        className="bg-white transition-colors duration-150 hover:bg-[#FFFCF9]"
                                    >
                                        <td className="border-r border-[#F0EBE5] px-5 py-3.5">
                                            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-[#FFF3E9] px-2 text-[10px] font-extrabold text-[#E96500]">
                                                {absoluteIndex + 1}
                                            </span>
                                        </td>

                                        {columns.map((column, cellIndex) => (
                                            <td
                                                key={
                                                    column.id ||
                                                    column.accessorKey ||
                                                    cellIndex
                                                }
                                                className="whitespace-nowrap border-r border-[#F0EBE5] px-4 py-3.5 text-[11px] font-medium text-[#554D43] first:pl-5 last:border-r-0 last:pr-5"
                                            >
                                                {renderCell(
                                                    column,
                                                    row,
                                                    absoluteIndex
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td
                                    colSpan={columns.length + 1}
                                    className="bg-white px-4 py-16 text-center"
                                >
                                    <div className="mx-auto flex max-w-xs flex-col items-center">
                                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF2E8] text-[#E96500]">
                                            <IconDatabase size={23} />
                                        </div>

                                        <p className="text-[13px] font-extrabold text-[#494238]">
                                            {globalFilter || activeFilter
                                                ? "No matching records"
                                                : emptyMessage}
                                        </p>

                                        <p className="mt-1 text-[10px] font-medium text-[#9A9186]">
                                            Try changing your search or filters.
                                        </p>

                                        {hasActiveFilters && (
                                            <button
                                                type="button"
                                                onClick={clearFilters}
                                                className="mt-3 rounded-lg bg-[#FFF5ED] px-3 py-2 text-[10px] font-extrabold text-[#E96500] transition hover:bg-[#FFEBDD]"
                                            >
                                                Clear all filters
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}

            <div className="flex flex-col gap-3 border-t border-[#F0EAE3] bg-white px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start">
                    <p className="text-[10px] font-medium text-[#8E857A]">
                        Showing{" "}
                        <strong className="font-extrabold text-[#39332C]">
                            {startRecord}
                        </strong>{" "}
                        to{" "}
                        <strong className="font-extrabold text-[#39332C]">
                            {endRecord}
                        </strong>{" "}
                        of{" "}
                        <strong className="font-extrabold text-[#39332C]">
                            {sortedRows.length}
                        </strong>{" "}
                        records
                    </p>

                    <div className="flex items-center gap-2">
                        <span className="whitespace-nowrap text-[10px] font-medium text-[#928A7F]">
                            Rows per page
                        </span>

                        <select
                            value={pageSize}
                            onChange={(event) => {
                                setPageSize(Number(event.target.value));
                                setPageIndex(0);
                            }}
                            className="h-8 rounded-lg border border-[#EAE1D7] bg-white px-2 text-[10px] font-bold text-[#554E44] outline-none transition focus:border-[#FF7200]/60"
                        >
                            {pageSizeOptions.map((size) => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                    <span className="mr-1 whitespace-nowrap text-[10px] font-medium text-[#928A7F]">
                        Page{" "}
                        <strong className="font-extrabold text-[#39332C]">
                            {currentPageIndex + 1}
                        </strong>{" "}
                        of{" "}
                        <strong className="font-extrabold text-[#39332C]">
                            {pageCount}
                        </strong>
                    </span>

                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => goToPage(0)}
                            disabled={currentPageIndex === 0 || loading}
                            aria-label="First page"
                            title="First page"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0E0D2] bg-white text-[#777064] transition hover:border-[#FF7200]/60 hover:bg-[#FFF0E4] hover:text-[#E96500] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            <IconChevronsLeft size={15} />
                        </button>

                        <button
                            type="button"
                            onClick={() => goToPage(currentPageIndex - 1)}
                            disabled={currentPageIndex === 0 || loading}
                            aria-label="Previous page"
                            title="Previous page"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0E0D2] bg-white text-[#777064] transition hover:border-[#FF7200]/60 hover:bg-[#FFF0E4] hover:text-[#E96500] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            <IconChevronLeft size={15} />
                        </button>

                        <div className="flex items-center gap-1">
                            {paginationPages.map((page, index) => {
                                if (page === "...") {
                                    return (
                                        <span
                                            key={`dots-${index}`}
                                            className="flex h-8 w-5 items-center justify-center text-[11px] font-bold text-[#A49A8D]"
                                        >
                                            ...
                                        </span>
                                    );
                                }

                                const active =
                                    currentPageIndex + 1 === page;

                                return (
                                    <button
                                        key={page}
                                        type="button"
                                        onClick={() => goToPage(page - 1)}
                                        disabled={loading}
                                        aria-label={`Go to page ${page}`}
                                        aria-current={active ? "page" : undefined}
                                        className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[10px] font-extrabold transition disabled:cursor-not-allowed ${
                                            active
                                                ? "border border-[#FF7200] bg-[#FF7200] text-white shadow-sm shadow-orange-200"
                                                : "border border-transparent bg-white text-[#777064] hover:border-[#F0E0D2] hover:bg-[#FFF5ED] hover:text-[#E96500]"
                                        }`}
                                    >
                                        {page}
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={() => goToPage(currentPageIndex + 1)}
                            disabled={
                                currentPageIndex >= pageCount - 1 || loading
                            }
                            aria-label="Next page"
                            title="Next page"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0E0D2] bg-white text-[#777064] transition hover:border-[#FF7200]/60 hover:bg-[#FFF0E4] hover:text-[#E96500] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            <IconChevronRight size={15} />
                        </button>

                        <button
                            type="button"
                            onClick={() => goToPage(pageCount - 1)}
                            disabled={
                                currentPageIndex >= pageCount - 1 || loading
                            }
                            aria-label="Last page"
                            title="Last page"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0E0D2] bg-white text-[#777064] transition hover:border-[#FF7200]/60 hover:bg-[#FFF0E4] hover:text-[#E96500] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            <IconChevronsRight size={15} />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
