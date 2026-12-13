import { NextResponse } from "next/server";
import {
  getDepartments,
  getDoctors,
  getSiteSettings,
  getTestimonials,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = getSiteSettings();
    const departments = getDepartments(true);
    const doctors = getDoctors(true);
    const testimonials = getTestimonials(true);

    return NextResponse.json({
      settings,
      departments,
      doctors,
      testimonials,
    });
  } catch (error) {
    console.error("Public clinic data error:", error);
    return NextResponse.json(
      { error: "Failed to load clinic information" },
      { status: 500 }
    );
  }
}

