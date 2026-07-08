import { describe, it, expect } from "vitest";
import { createWorkOrderSchema, updateWorkOrderSchema } from "./validation";

describe("createWorkOrderSchema", () => {
  it("accepts a valid payload and defaults description to empty string", () => {
    const result = createWorkOrderSchema.safeParse({
      title: "Fix leaking pipe",
      priority: "High",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.description).toBe("");
      expect(result.data.title).toBe("Fix leaking pipe");
    }
  });

  it("rejects a title that is too short", () => {
    const result = createWorkOrderSchema.safeParse({
      title: "A",
      description: "",
      priority: "Low",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.title).toBeDefined();
    }
  });

  it("rejects a title over 80 characters", () => {
    const result = createWorkOrderSchema.safeParse({
      title: "a".repeat(81),
      priority: "Low",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid priority", () => {
    const result = createWorkOrderSchema.safeParse({
      title: "Valid title",
      priority: "Urgent",
    });
    expect(result.success).toBe(false);
  });

  it("trims whitespace from the title", () => {
    const result = createWorkOrderSchema.safeParse({
      title: "  Replace filter  ",
      priority: "Medium",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Replace filter");
    }
  });
});

describe("updateWorkOrderSchema", () => {
  it("requires a valid status in addition to create fields", () => {
    const result = updateWorkOrderSchema.safeParse({
      title: "Valid title",
      description: "",
      priority: "Low",
      status: "Not A Status",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a fully valid update payload", () => {
    const result = updateWorkOrderSchema.safeParse({
      title: "Valid title",
      description: "Updated description",
      priority: "Medium",
      status: "In Progress",
    });
    expect(result.success).toBe(true);
  });
});
