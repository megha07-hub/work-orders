"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldErrors, Priority, Status, WorkOrder } from "@/lib/types";

type Props =
  | {
      mode: "create";
      initialValues?: undefined;
    }
  | {
      mode: "edit";
      initialValues: WorkOrder;
    };

const priorities: Priority[] = ["Low", "Medium", "High"];
const statuses: Status[] = ["Open", "In Progress", "Done"];

export function WorkOrderForm(props: Props) {
  const router = useRouter();
  const isEdit = props.mode === "edit";

  const [title, setTitle] = useState(isEdit ? props.initialValues.title : "");
  const [description, setDescription] = useState(
    isEdit ? props.initialValues.description : ""
  );
  const [priority, setPriority] = useState<Priority>(
    isEdit ? props.initialValues.priority : "Medium"
  );
  const [status, setStatus] = useState<Status>(
    isEdit ? props.initialValues.status : "Open"
  );

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFieldErrors({});
    setSuccess(null);

    const url = isEdit
      ? `/api/work-orders/${props.initialValues.id}`
      : "/api/work-orders";
    const method = isEdit ? "PUT" : "POST";
    const body = isEdit
      ? { title, description, priority, status }
      : { title, description, priority };

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.status === 400) {
        const data = await res.json();
        setFieldErrors(data.fieldErrors ?? {});
        setFormError(data.error ?? "Please fix the errors below.");
        setIsSubmitting(false);
        return;
      }

      if (!res.ok) {
        throw new Error("Something went wrong. Please try again.");
      }

      const saved: WorkOrder = await res.json();
      setSuccess(isEdit ? "Work order updated." : "Work order created.");
      router.push(`/work-orders/${saved.id}`);
      router.refresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {formError}
        </p>
      )}
      {success && (
        <p
          role="status"
          className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700"
        >
          {success}
        </p>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-700">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={!!fieldErrors.title}
          aria-describedby={fieldErrors.title ? "title-error" : undefined}
          className="focus-ring mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          required
          minLength={2}
          maxLength={80}
        />
        {fieldErrors.title && (
          <p id="title-error" role="alert" className="mt-1 text-xs text-red-600">
            {fieldErrors.title.join(" ")}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={!!fieldErrors.description}
          aria-describedby={fieldErrors.description ? "description-error" : undefined}
          rows={5}
          maxLength={2000}
          className="focus-ring mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        {fieldErrors.description && (
          <p id="description-error" role="alert" className="mt-1 text-xs text-red-600">
            {fieldErrors.description.join(" ")}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-slate-700">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className="focus-ring mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {priorities.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {fieldErrors.priority && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {fieldErrors.priority.join(" ")}
            </p>
          )}
        </div>

        {isEdit && (
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              id="status"
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as Status)}
              className="focus-ring mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {fieldErrors.status && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {fieldErrors.status.join(" ")}
              </p>
            )}
          </div>
        )}
      </div>

      {!isEdit && (
        <p className="text-sm text-slate-500">
          New work orders start with status <span className="font-medium">Open</span>.
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="focus-ring rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving…"
            : isEdit
            ? "Save changes"
            : "Create work order"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="focus-ring rounded-md px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
