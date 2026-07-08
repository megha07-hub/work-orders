import { NextRequest, NextResponse } from "next/server";
import { deleteWorkOrder, getWorkOrderById, updateWorkOrder } from "@/lib/db";
import { updateWorkOrderSchema } from "@/lib/validation";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const order = await getWorkOrderById(params.id);
  if (!order) {
    return NextResponse.json({ error: "Work order not found" }, { status: 404 });
  }
  return NextResponse.json(order);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = updateWorkOrderSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: result.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const updated = await updateWorkOrder(params.id, result.data);
  if (!updated) {
    return NextResponse.json({ error: "Work order not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const deleted = await deleteWorkOrder(params.id);
  if (!deleted) {
    return NextResponse.json({ error: "Work order not found" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
