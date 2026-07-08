import { z } from "zod";

export const PriorityEnum = z.enum(["Low", "Medium", "High"]);
export const StatusEnum = z.enum(["Open", "In Progress", "Done"]);

// Used for POST /api/work-orders (create). Status is not accepted from the
// client on create — it always defaults to "Open" server-side.
export const createWorkOrderSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(80, "Title must be at most 80 characters"),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters")
    .default(""),
  priority: PriorityEnum,
});

// Used for PUT /api/work-orders/:id (edit). All fields editable, including
// status, since a work order's lifecycle moves through statuses over time.
export const updateWorkOrderSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(80, "Title must be at most 80 characters"),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters")
    .default(""),
  priority: PriorityEnum,
  status: StatusEnum,
});

export type CreateWorkOrderInput = z.infer<typeof createWorkOrderSchema>;
export type UpdateWorkOrderInput = z.infer<typeof updateWorkOrderSchema>;
