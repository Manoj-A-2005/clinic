import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { createTestimonial, getTestimonials } from "@/lib/db";
import { testimonialSchema } from "@/lib/validators";
import { readJsonBody } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ testimonials: getTestimonials(false) });
}

export async function POST(request: NextRequest) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await readJsonBody(request);
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid testimonial data" },
      { status: 400 }
    );
  }

  const testimonial = createTestimonial(parsed.data);
  return NextResponse.json({ testimonial }, { status: 201 });
}

