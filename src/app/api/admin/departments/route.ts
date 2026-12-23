import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { createDepartment, getDepartments } from "@/lib/db";
import { departmentSchema } from "@/lib/validators";
import { readJsonBody } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ departments: getDepartments(false) });
}

export async function POST(request: NextRequest) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await readJsonBody(request);
  const parsed = departmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid department data" },
      { status: 400 }
    );
  }

  const department = createDepartment(parsed.data);
  return NextResponse.json({ department }, { status: 201 });
}

