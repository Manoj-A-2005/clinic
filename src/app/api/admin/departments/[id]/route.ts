import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { deleteDepartment, updateDepartment } from "@/lib/db";
import { departmentSchema } from "@/lib/validators";
import { readJsonBody } from "@/lib/http";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await readJsonBody(request);
  const parsed = departmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid department data" },
      { status: 400 }
    );
  }

  const updated = updateDepartment(Number(id), parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Department not found" }, { status: 404 });
  }

  return NextResponse.json({ department: updated });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const ok = deleteDepartment(Number(id));
  if (!ok) {
    return NextResponse.json({ error: "Department not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

