import Link from "next/link";
import { WorkOrderForm } from "@/components/WorkOrderForm";

export default function NewWorkOrderPage() {
  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link
          href="/work-orders"
          className="focus-ring text-sm text-slate-500 hover:text-slate-700"
        >
          ← Back to list
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">New Work Order</h1>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <WorkOrderForm mode="create" />
      </div>
    </div>
  );
}
