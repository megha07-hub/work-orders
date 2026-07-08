import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WorkOrderForm } from "./WorkOrderForm";

const pushMock = vi.fn();
const refreshMock = vi.fn();
const backMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
    back: backMock,
  }),
}));

describe("WorkOrderForm (create flow)", () => {
  beforeEach(() => {
    pushMock.mockClear();
    refreshMock.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("submits the form and navigates to the new work order on success", async () => {
    const user = userEvent.setup();
    const created = {
      id: "abc-123",
      title: "Replace air filter",
      description: "Rooftop unit",
      priority: "Medium",
      status: "Open",
      updatedAt: new Date().toISOString(),
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => created,
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<WorkOrderForm mode="create" />);

    await user.type(screen.getByLabelText(/title/i), "Replace air filter");
    await user.type(screen.getByLabelText(/description/i), "Rooftop unit");
    await user.selectOptions(screen.getByLabelText(/priority/i), "Medium");
    await user.click(screen.getByRole("button", { name: /create work order/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/work-orders",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({
            title: "Replace air filter",
            description: "Rooftop unit",
            priority: "Medium",
          }),
        })
      );
    });

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/work-orders/abc-123");
    });
  });

  it("shows field-level validation errors returned by the API", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: "Validation failed",
        fieldErrors: { title: ["Title must be at least 2 characters"] },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<WorkOrderForm mode="create" />);

    await user.type(screen.getByLabelText(/title/i), "A");
    await user.click(screen.getByRole("button", { name: /create work order/i }));

    expect(
      await screen.findByText(/title must be at least 2 characters/i)
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });
});
