import { useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { deleteReview, listReviews } from "../api/admin.api";
import { useAdminQuery } from "../lib/useAdminQuery";
import { useUrlFilters } from "../lib/useUrlFilters";
import { formatDate, humanize, metaOf, profileName, rowsOf } from "../lib/format";
import { PageHeader, Select } from "../components/ui";
import DataTable from "../components/DataTable";
import { ConfirmDialog } from "../components/Modal";

const TYPE_OPTIONS = [
  { value: "", label: "All" },
  { value: "doctor", label: "Doctors" },
  { value: "pharmacy", label: "Pharmacies" },
  { value: "laboratory", label: "Laboratories" },
];

function Rating({ value }) {
  const rating = Math.round(Number(value) || 0);
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i < rating ? "fill-amber-400 text-amber-400" : "text-[#D9D9E3]"}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

const reviewedProfile = (r) => r.doctor || r.pharmacy || r.laboratory || null;

export default function Reviews() {
  const [filters, setFilters] = useUrlFilters({ type: "", page: 1 });
  const [deleting, setDeleting] = useState(null);

  const query = useAdminQuery(
    () => listReviews({ page: filters.page, limit: 20, profile_type: filters.type }),
    `${filters.type}|${filters.page}`,
  );

  return (
    <>
      <PageHeader title="Reviews" description="Patient reviews of doctors, pharmacies and laboratories." />

      <div className="mb-4">
        <Select id="review-type" label="About" value={filters.type} options={TYPE_OPTIONS} onChange={(type) => setFilters({ type })} />
      </div>

      <DataTable
        rows={rowsOf(query.data)}
        loading={query.loading}
        error={query.error}
        onRetry={query.reload}
        emptyMessage="No reviews yet."
        meta={metaOf(query.data)}
        onPageChange={(page) => setFilters({ page })}
        columns={[
          { key: "rating", header: "Rating", render: (r) => <Rating value={r.rating} /> },
          { key: "message", header: "Review", className: "max-w-md", render: (r) => <p className="line-clamp-2">{r.message || "—"}</p> },
          {
            key: "about",
            header: "About",
            render: (r) => (
              <div>
                <p>{reviewedProfile(r) ? profileName(reviewedProfile(r)) : "—"}</p>
                <p className="text-xs text-[#5B5B6B]">{humanize(r.profile_type)}</p>
              </div>
            ),
          },
          { key: "reviewer", header: "By", render: (r) => (r.reviewer ? profileName(r.reviewer) : "—") },
          { key: "date", header: "Date", render: (r) => formatDate(r.createdAt) },
          {
            key: "actions",
            header: <span className="sr-only">Actions</span>,
            className: "text-right",
            render: (r) => (
              <button
                type="button"
                onClick={() => setDeleting(r)}
                className="rounded-md p-1.5 text-[#5B5B6B] hover:bg-red-50 hover:text-red-600"
                aria-label="Delete review"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            ),
          },
        ]}
      />

      {deleting && (
        <ConfirmDialog
          title="Delete this review?"
          confirmLabel="Delete review"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await deleteReview(deleting.id);
            query.reload();
          }}
        >
          <blockquote className="rounded-lg bg-[#f8f9fc] p-3 italic">“{deleting.message || "No text"}”</blockquote>
          <p>It will be removed from the provider's public profile.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
