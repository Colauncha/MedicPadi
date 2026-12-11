import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, ErrorBanner } from "./ui";

/**
 * columns: [{ key, header, render?(row), className? }]
 * Keeps the last rows visible (dimmed) while a new page loads.
 */
export default function DataTable({
  columns,
  rows,
  loading,
  error,
  onRetry,
  onRowClick,
  rowKey = (row) => row.id,
  emptyMessage = "Nothing to show yet.",
  meta,
  onPageChange,
}) {
  const showSkeleton = loading && rows.length === 0;

  return (
    <Card className="overflow-hidden">
      {error && (
        <div className="px-4 pt-4">
          <ErrorBanner error={error} onRetry={onRetry} />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-[#E6E6EF] bg-[#f8f9fc] text-xs uppercase tracking-wide text-[#5B5B6B]">
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col" className={`px-4 py-3 font-medium ${col.className || ""}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody
            className={`divide-y divide-[#EFEFF5] transition-opacity ${loading && rows.length ? "opacity-60" : ""}`}
            aria-busy={loading || undefined}
          >
            {showSkeleton &&
              Array.from({ length: 5 }, (_, i) => (
                <tr key={`skeleton-${i}`}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-4">
                      <div className="h-3 w-3/4 animate-pulse rounded bg-[#ECECF4]" />
                    </td>
                  ))}
                </tr>
              ))}
            {!loading && !error && rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-[#5B5B6B]">
                  {emptyMessage}
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === "Enter") onRowClick(row);
                      }
                    : undefined
                }
                tabIndex={onRowClick ? 0 : undefined}
                className={
                  onRowClick
                    ? "cursor-pointer hover:bg-[#f8f9fc] focus:bg-[#f0f2f8] focus:outline-none"
                    : ""
                }
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 align-middle text-[#121212] ${col.className || ""}`}>
                    {col.render ? col.render(row) : (row[col.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {meta && onPageChange && <Pagination meta={meta} onPageChange={onPageChange} />}
    </Card>
  );
}

function Pagination({ meta, onPageChange }) {
  const page = meta.page || 1;
  const pages = meta.total_pages || 1;
  return (
    <div className="flex items-center justify-between border-t border-[#E6E6EF] px-4 py-3 text-sm text-[#5B5B6B]">
      <span>
        {meta.total ?? 0} total · page {page} of {pages}
      </span>
      <div className="flex gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="rounded-md p-1.5 hover:bg-[#f0f2f8] disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          className="rounded-md p-1.5 hover:bg-[#f0f2f8] disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
