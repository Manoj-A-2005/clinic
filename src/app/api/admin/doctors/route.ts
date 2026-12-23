import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { createDoctor, getDoctors } from "@/lib/db";
import { doctorSchema } from "@/lib/validators";
import { readJsonBody } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ doctors: getDoctors(false) });
}

export async function POST(request: NextRequest) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await readJsonBody(request);
  const parsed = doctorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid doctor data" },
      { status: 400 }
    );
  }

  const doctor = createDoctor(parsed.data);
  return NextResponse.json({ doctor }, { status: 201 });
}

