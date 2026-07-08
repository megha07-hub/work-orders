import Link from "next/link";
import { getWorkOrders } from "@/lib/db";
import { PriorityBadge, StatusBadge } from "@/components/Badge";
import { SearchBar } from "@/components/SearchBar";

// Always read the latest file contents — this is a low-traffic internal
// tool backed by a JSON file, so we favor freshness over caching.
export const dynamic = "force-dynamic";
export const fetchCache = "default-no-store";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function WorkOrdersPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q ?? "";
  const orders = await getWorkOrders({ q });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Work Orders</h1>
          <p className="text-sm text-slate-500">
            {orders.length} order{orders.length === 1 ? "" : "s"}
            {q && <> matching &ldquo;{q}&rdquo;</>}
          </p>
        </div>
        <Link
          href="/work-orders/new"
          className="focus-ring inline-flex items-center justify-center rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          + New work order
        </Link>
      </div>

      <SearchBar initialQuery={q} />

      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {q ? (
            <p>No work orders match &ldquo;{q}&rdquo;.</p>
          ) : (
            <p>No work orders yet. Create one to get started.</p>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Title
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Priority
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm">
                    <Link
                      href={`/work-orders/${order.id}`}
                      className="focus-ring rounded font-medium text-slate-900 hover:text-brand-600"
                    >
                      {order.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <PriorityBadge priority={order.priority} />
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">
                    {formatDate(order.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
