export type Priority = "Low" | "Medium" | "High";
export type Status = "Open" | "In Progress" | "Done";

export type WorkOrder = {
  id: string; // uuid
  title: string; // 2-80 chars
  description: string; // up to ~2000 chars
  priority: Priority;
  status: Status;
  updatedAt: string; // ISO string
};

export type WorkOrderInput = {
  title: string;
  description: string;
  priority: Priority;
  status?: Status;
};

export type FieldErrors = Record<string, string[]>;

export type ApiErrorResponse = {
  error: string;
  fieldErrors?: FieldErrors;
};
