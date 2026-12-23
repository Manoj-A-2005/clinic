import { NextRequest, NextResponse } from "next/server";
import { createAppointment } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { appointmentCreateSchema } from "@/lib/validators";
import { readJsonBody } from "@/lib/http";

export async function POST(request: NextRequest) {
  const retryAfter = checkRateLimit(`appt:${getClientIp(request)}`, 10, 60 * 60 * 1000);
  if (retryAfter !== null) {
    return NextResponse.json(
      { error: "Too many appointment requests from your network. Please call us instead." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  try {
    const body = await readJsonBody(request);
    const parsed = appointmentCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const created = createAppointment(parsed.data);

    return NextResponse.json(
      {
        success: true,
        message: "Your appointment request has been submitted successfully.",
        appointment: {
          reference_code: created.reference_code,
          patient_name: created.patient_name,
          department_name: created.department_name,
          doctor_name: created.doctor_name,
          preferred_date: created.preferred_date,
          preferred_time: created.preferred_time,
          status: created.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create appointment error:", error);
    // Only surface the one known, user-actionable message; never internal errors.
    const known = "Selected department does not exist";
    const message =
      error instanceof Error && error.message === known
        ? known
        : "We could not submit your request right now. Please try again or call us.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

