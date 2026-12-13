import { NextRequest, NextResponse } from "next/server";
import { createAppointment } from "@/lib/db";
import { appointmentCreateSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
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
    const message =
      error instanceof Error ? error.message : "Failed to submit appointment";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

