# Technician Work Orders

Small Next.js app for managing work orders — list, create, edit, delete, view detail, search by title. Built for the full-stack take-home assessment.

## Stack

Next.js 14 (App Router), TypeScript, Tailwind, Zod for validation, JSON file for storage (no DB per the brief). Tests with Vitest + React Testing Library.

## Running it

```bash
npm install
npm run seed     # drops 7 sample work orders into data/work-orders.json
npm run dev       # http://localhost:3000
```

```bash
npm run build
npm start
npm test
```

`/` just redirects to `/work-orders`. If you don't run the seed script the app still works, just starts empty.

## Notes on how I approached it

Server components handle the reads (list/detail/edit pages pull straight from `lib/db.ts`), client components only where there's actual interaction — the form, the search box, the delete button. Mutations go through the route handlers like the spec asked for (`app/api/work-orders/...`), even though the pages themselves don't need to fetch over HTTP for reads since they're already on the server.

For the search-vs-filter choice I went with title search instead of a status filter — felt like the more useful "find the thing I'm looking for" case for a queue like this. The data layer already supports filtering by status too (`getWorkOrders({ status, q })`), so it wouldn't take much to add a status dropdown later if needed.

Pages are set to `dynamic = "force-dynamic"` so they always read the current file — didn't want stale caching hiding a delete/edit. If this were on a real DB I'd probably lean on `revalidatePath` instead.

Validation is split into a create schema (no `status` — new orders always start Open) and an update schema (status included, since editing is how status actually changes). Both routes return field-level errors that the form displays inline.

Description is rendered as plain text, no `dangerouslySetInnerHTML`, so no injection risk there.

One thing worth flagging: writes to the JSON file are queued in-process so two rapid submits don't clobber each other, but that only holds within a single Node process — not something I'd rely on beyond this kind of assessment.

## What I left out

No DB, no auth, no file uploads — per the brief. Went with search over a status filter (see above). Skipped Playwright — the component test covers the same core flow (fill form → submit → success/error) without needing a browser, and it was a better use of the time budget.

## Tests

```bash
npm test
```

A handful of tests, not trying to be exhaustive:
- `lib/validation.test.ts` — the Zod schemas do what they should (valid input passes, short/invalid stuff gets rejected, create vs update differ on status).
- `components/WorkOrderForm.test.tsx` — filling out the create form and submitting hits the API with the right payload and redirects on success; a validation error from the API shows up next to the field instead of navigating away.

## Structure

```
app/
  work-orders/
    page.tsx              # list + search
    new/page.tsx           # create form
    [id]/page.tsx          # detail
    [id]/edit/page.tsx     # edit form
  api/work-orders/
    route.ts               # GET (list, ?status/?q), POST
    [id]/route.ts          # GET, PUT, DELETE
lib/
  types.ts
  validation.ts
  db.ts                     # reads/writes data/work-orders.json
components/
  WorkOrderForm.tsx
  SearchBar.tsx
  DeleteButton.tsx
  Badge.tsx
scripts/seed.ts
data/work-orders.json
```

Spent roughly the ~4h target — CRUD, validation, a couple tests, and this readme.