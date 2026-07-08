import { NextRequest, NextResponse } from "next/server";
import { createWorkOrder, getWorkOrders } from "@/lib/db";
import { createWorkOrderSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;
  const q = searchParams.get("q") ?? undefined;

  const orders = await getWorkOrders({ status, q });
  return NextResponse.json(orders);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = createWorkOrderSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: result.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const created = await createWorkOrder({
    title: result.data.title,
    description: result.data.description,
    priority: result.data.priority,
    status: "Open",
  });

  return NextResponse.json(created, { status: 201 });
}
