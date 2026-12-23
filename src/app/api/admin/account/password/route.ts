import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { changeAdminPassword } from "@/lib/db";
import { adminPasswordChangeSchema } from "@/lib/validators";
import { readJsonBody } from "@/lib/http";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const retryAfter = checkRateLimit(`admin-password:${getClientIp(request)}`, 10, 15 * 60 * 1000);
  if (retryAfter !== null) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  const body = await readJsonBody(request);
  const parsed = adminPasswordChangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid password change request" },
      { status: 400 }
    );
  }

  const ok = changeAdminPassword(
    admin.id,
    parsed.data.current_password,
    parsed.data.new_password
  );
  if (!ok) {
    return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
