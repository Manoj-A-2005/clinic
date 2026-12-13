import { NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { getAppointments, getDashboardAnalytics } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const analytics = getDashboardAnalytics();
  const recentAppointments = getAppointments().slice(0, 6);

  return NextResponse.json({
    analytics,
    recentAppointments,
  });
}

