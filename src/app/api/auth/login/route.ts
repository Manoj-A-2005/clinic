import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, signAdminToken } from "@/lib/auth";
import { verifyAdminCredentials } from "@/lib/db";
import { checkRateLimit, clearRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators";
import { readJsonBody } from "@/lib/http";

export async function POST(request: NextRequest) {
  const limitKey = `login:${getClientIp(request)}`;
  const retryAfter = checkRateLimit(limitKey, 10, 15 * 60 * 1000);
  if (retryAfter !== null) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  try {
    const body = await readJsonBody(request);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid login input" },
        { status: 400 }
      );
    }

    const admin = verifyAdminCredentials(parsed.data.email, parsed.data.password);
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    clearRateLimit(limitKey);
    const token = await signAdminToken(admin);
    const response = NextResponse.json({
      success: true,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });

    // Secure only when the request actually arrived over HTTPS (directly or via the proxy).
    // A Secure cookie over plain http:// is silently dropped by browsers, which made login
    // appear to succeed and then bounce back to the login page.
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const isHttps = request.nextUrl.protocol === "https:" || forwardedProto === "https";

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to process login request" },
      { status: 500 }
    );
  }
}

