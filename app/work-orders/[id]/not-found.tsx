import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-md space-y-4 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
      <h1 className="text-xl font-semibold text-slate-900">Work order not found</h1>
      <p className="text-sm text-slate-500">
        It may have been deleted, or the link is incorrect.
      </p>
      <Link
        href="/work-orders"
        className="focus-ring inline-block rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
      >
        Back to list
      </Link>
    </div>
  );
}
