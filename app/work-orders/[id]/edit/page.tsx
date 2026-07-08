import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkOrderById } from "@/lib/db";
import { WorkOrderForm } from "@/components/WorkOrderForm";

export const dynamic = "force-dynamic";

export default async function EditWorkOrderPage({
  params,
}: {
  params: { id: string };
}) {
  const order = await getWorkOrderById(params.id);
  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link
          href={`/work-orders/${order.id}`}
          className="focus-ring text-sm text-slate-500 hover:text-slate-700"
        >
          ← Back to detail
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Edit Work Order</h1>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <WorkOrderForm mode="edit" initialValues={order} />
      </div>
    </div>
  );
}
