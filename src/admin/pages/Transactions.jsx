import { useState } from "react";
import { X } from "lucide-react";
import { listTransactions } from "../api/admin.api";
import { useAdminQuery } from "../lib/useAdminQuery";
import { useUrlFilters } from "../lib/useUrlFilters";
import { formatDateTime, formatMoney, humanize, metaOf, rowsOf, shortId } from "../lib/format";
import { DetailList, PageHeader, StatusBadge, inputClass } from "../components/ui";
import DataTable from "../components/DataTable";
import { Modal } from "../components/Modal";

export default function Transactions() {
  const [filters, setFilters] = useUrlFilters({ user: "", page: 1 });
  const [selected, setSelected] = useState(null);

  const query = useAdminQuery(
    () => listTransactions({ page: filters.page, limit: 20, id: filters.user }),
    `${filters.user}|${filters.page}`,
  );

  const handleFilter = (e) => {
    e.preventDefault();
    setFilters({ user: new FormData(e.currentTarget).get("user")?.toString().trim() });
  };

  return (
    <>
      <PageHeader title="Transactions" description="Payments across appointments, requisitions and subscriptions." />

      <form onSubmit={handleFilter} className="mb-4 flex flex-wrap items-center gap-2">
        <label htmlFor="tx-user" className="text-sm text-[#5B5B6B]">User ID</label>
        <input
          key={filters.user}
          id="tx-user"
          name="user"
          defaultValue={filters.user}
          placeholder="Paste a user ID and press Enter"
          className={`${inputClass} h-9 w-80 max-w-full font-mono text-xs`}
        />
        {filters.user && (
          <button
            type="button"
            onClick={() => setFilters({ user: "" })}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm text-[#5B5B6B] hover:bg-[#f0f2f8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Clear
          </button>
        )}
      </form>

      <DataTable
        rows={rowsOf(query.data)}
        loading={query.loading}
        error={query.error}
        onRetry={query.reload}
        emptyMessage={filters.user ? "This user has no transactions." : "No transactions yet."}
        onRowClick={setSelected}
        meta={metaOf(query.data)}
        onPageChange={(page) => setFilters({ page })}
        columns={[
          { key: "date", header: "Date", render: (t) => formatDateTime(t.createdAt) },
          { key: "type", header: "For", render: (t) => humanize(t.source_type) },
          { key: "amount", header: "Amount", className: "text-right", render: (t) => formatMoney(t.amount, t.currency) },
          { key: "status", header: "Status", render: (t) => <StatusBadge status={t.payment_status} /> },
          { key: "payer", header: "Payer", render: (t) => <span className="font-mono text-xs">{shortId(t.user_id)}</span> },
          { key: "ref", header: "Reference", render: (t) => <span className="font-mono text-xs">{t.gateway_reference || "—"}</span> },
        ]}
      />

      {selected && (
        <Modal title="Transaction" onClose={() => setSelected(null)} wide>
          <DetailList
            items={[
              { label: "Amount", value: formatMoney(selected.amount, selected.currency) },
              { label: "Status", value: <StatusBadge status={selected.payment_status} /> },
              { label: "For", value: humanize(selected.source_type) },
              { label: "Date", value: formatDateTime(selected.createdAt) },
              { label: "Payer (user ID)", value: <span className="font-mono text-xs">{selected.user_id}</span> },
              { label: "Provider (user ID)", value: <span className="font-mono text-xs">{selected.provider_id || "—"}</span> },
              { label: "Source ID", value: <span className="font-mono text-xs">{selected.source_id || "—"}</span> },
              { label: "Gateway", value: humanize(selected.gateway) },
              { label: "Gateway reference", value: <span className="font-mono text-xs">{selected.gateway_reference || "—"}</span> },
              { label: "Transaction ID", value: <span className="font-mono text-xs">{selected.id}</span> },
            ]}
          />
        </Modal>
      )}
    </>
  );
}
