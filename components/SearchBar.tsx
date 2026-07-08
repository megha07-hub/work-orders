"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

export function SearchBar({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) {
      params.set("q", value.trim());
    } else {
      params.delete("q");
    }
    startTransition(() => {
      router.push(`/work-orders?${params.toString()}`);
    });
  }

  function handleClear() {
    setValue("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    startTransition(() => {
      router.push(`/work-orders?${params.toString()}`);
    });
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="flex gap-2">
      <label htmlFor="search" className="sr-only">
        Search by title
      </label>
      <input
        id="search"
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search by title…"
        className="focus-ring w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 text-sm"
      />
      <button
        type="submit"
        className="focus-ring rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        {isPending ? "Searching…" : "Search"}
      </button>
      {initialQuery && (
        <button
          type="button"
          onClick={handleClear}
          className="focus-ring rounded-md px-3 py-2 text-sm text-slate-500 hover:text-slate-700"
        >
          Clear
        </button>
      )}
    </form>
  );
}
