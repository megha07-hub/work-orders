import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkOrderById } from "@/lib/db";
import { PriorityBadge, StatusBadge } from "@/components/Badge";
import { DeleteButton } from "@/components/DeleteButton";

export const dynamic = "force-dynamic";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function WorkOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const order = await getWorkOrderById(params.id);
  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Link
        href="/work-orders"
        className="focus-ring text-sm text-slate-500 hover:text-slate-700"
      >
        ← Back to list
      </Link>

      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">{order.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <PriorityBadge priority={order.priority} />
              <StatusBadge status={order.status} />
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              href={`/work-orders/${order.id}/edit`}
              className="focus-ring rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Edit
            </Link>
            <DeleteButton id={order.id} title={order.title} redirectTo="/work-orders" />
          </div>
        </div>

        <dl className="mt-6 space-y-4">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Description
            </dt>
            {/* Rendered as plain text (React escapes by default) — no
                dangerouslySetInnerHTML, so no HTML/script injection risk. */}
            <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
              {order.description || (
                <span className="italic text-slate-400">No description provided.</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Last updated
            </dt>
            <dd className="mt-1 text-sm text-slate-700">{formatDate(order.updatedAt)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
