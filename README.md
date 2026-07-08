# Technician Work Orders

A small, production-minded Next.js app for managing technician work orders: list, create, edit, delete, view detail, and search by title. Built for the "Full-Stack Developer (Next.js/TypeScript)" take-home assessment.

## Stack

- **Next.js 14** (App Router), **TypeScript** (strict mode)
- **Tailwind CSS** for styling
- **Zod** for server-side validation
- File-based JSON persistence (no database)
- **Vitest** + **React Testing Library** for tests

## Setup & Run

```bash
npm install
npm run seed      # writes 7 sample work orders to data/work-orders.json
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build (type-checks + lints)
npm start           # run the production build
npm test            # run the test suite once
npm run test:watch  # watch mode
```

The app redirects `/` → `/work-orders`. If you skip `npm run seed`, the app still works — it starts with an empty list (`data/work-orders.json` is initialized to `[]` automatically on first read/write).

## Architecture Decisions

**Server components for reads, Route Handlers for writes.** The list, detail, and edit pages are Server Components that call the data module (`lib/db.ts`) directly for reads — no self-fetching over HTTP, which avoids an unnecessary network hop for data that's already local to the server process. All mutations (create/update/delete) go through the required Route Handlers (`app/api/work-orders/route.ts` and `app/api/work-orders/[id]/route.ts`) and are called from Client Components via `fetch`, so the wire contract described in the assessment (`GET/POST/PUT/DELETE /api/work-orders`) is fully implemented and independently testable/usable by any client, not just this UI.

**Client Components only where interaction is needed:** the create/edit form (`WorkOrderForm`), the search box (`SearchBar`), and the delete button (`DeleteButton`). Everything else — layout, list table, detail view — is a Server Component.

**Caching:** list and detail pages use `export const dynamic = "force-dynamic"` (no caching, always read the current file). This is a low-traffic internal tool backed by a single JSON file rather than a database with its own caching layer, so correctness (always showing the latest edit) was prioritized over shaving off a read. If this were backed by a real database, I'd instead use `revalidatePath('/work-orders')` after mutations and let Next.js cache reads in between.

**Search vs. status filter:** implemented **text search by title** (`?q=`) rather than a status filter. Title search is the more common "find the thing I'm thinking of" entry point for a work-order queue, and the underlying `getWorkOrders()` function already accepts an optional `status` param too, so adding a status filter later is a small, additive UI change — not a re-architecture.

**Validation:** two Zod schemas — `createWorkOrderSchema` (no `status` field; new orders always start `Open`, enforced server-side even if a client tried to send one) and `updateWorkOrderSchema` (includes `status`, since edits are the only way a work order should change lifecycle stage). Both API routes return `400` with `{ error, fieldErrors }` on failure; the form reads `fieldErrors` and renders them inline next to each field, plus a top-level alert.

**Safe rendering:** the description is rendered as plain React children (`{order.description}`), never through `dangerouslySetInnerHTML`. React escapes text content by default, so there's no HTML/script injection surface even though descriptions are free text.

**Persistence:** `lib/db.ts` reads/writes `data/work-orders.json` and serializes writes through an in-process promise queue, so two near-simultaneous mutations (e.g., an accidental double-submit) don't interleave and corrupt the file. This is *not* safe across multiple server processes — acceptable for this assessment's scope (single dev/prod process, no auth, no concurrent-writer requirement) but called out here as a known limitation rather than a silent gap.

## What I skipped to stay in scope (per the assessment's guardrails)

- No database — file-based JSON as specified.
- No authentication/RBAC.
- No file/image uploads.
- No status-filter UI (title search chosen instead, see above) — the API supports both.
- No Playwright E2E — the Vitest + Testing Library coverage below exercises the same core flow (fill form → submit → API call → success/error paths) faster and without a browser dependency; adding Playwright is a natural next step given more time.

## Testing

```bash
npm test
```

9 tests across 2 files:

- **`lib/validation.test.ts`** (7 tests) — the Zod schemas: valid payloads, title length bounds, invalid priority/status, whitespace trimming, and that `create` vs `update` schemas differ correctly (create has no `status`, update requires one).
- **`components/WorkOrderForm.test.tsx`** (2 tests) — the core user-facing flow: filling out and submitting the create form results in the correct `POST /api/work-orders` payload and a redirect to the new order's detail page; submitting invalid data surfaces the field-level error returned by the API instead of navigating away.

## Project Structure

```
app/
  work-orders/
    page.tsx              # list + search (Server Component)
    new/page.tsx           # create form
    [id]/page.tsx          # detail view
    [id]/edit/page.tsx     # edit form
    [id]/not-found.tsx
  api/work-orders/
    route.ts               # GET (list, ?status/?q), POST (create)
    [id]/route.ts          # GET, PUT, DELETE
lib/
  types.ts                 # WorkOrder, Priority, Status, etc.
  validation.ts             # Zod schemas
  db.ts                     # JSON file read/write module
components/
  WorkOrderForm.tsx         # create/edit form (Client Component)
  SearchBar.tsx              # title search (Client Component)
  DeleteButton.tsx            # delete with confirm (Client Component)
  Badge.tsx                   # priority/status pills
scripts/
  seed.ts                    # writes sample data
data/
  work-orders.json           # the "database"
```

## Time spent

Roughly on target for the ~4-hour budget: core CRUD, validation, tests, and this README, without drifting into the explicitly out-of-scope items (DB, auth, uploads, E2E).
