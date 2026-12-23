import { NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { getPageTextOverrides, updatePageTexts } from "@/lib/db";
import { readJsonBody } from "@/lib/http";
import {
  PAGE_TEXT_KEYS,
  PAGE_TEXT_MAX_LENGTH,
  PAGE_TEXT_FIELDS,
  mergePageTexts,
} from "@/lib/page-text";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const overrides = getPageTextOverrides();
  const current = mergePageTexts(overrides);
  return NextResponse.json({
    texts: Object.fromEntries(
      PAGE_TEXT_FIELDS.map((f) => [f.key, { value: current[f.key], override: overrides[f.key] ?? "" }])
    ),
  });
}

export async function PATCH(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await readJsonBody(request);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid page text payload" }, { status: 400 });
  }

  const patch: Record<string, string> = {};
  for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
    if (!PAGE_TEXT_KEYS.has(key)) {
      return NextResponse.json({ error: `Unknown text field: ${key}` }, { status: 400 });
    }
    if (typeof value !== "string") {
      return NextResponse.json({ error: "Each text must be a string" }, { status: 400 });
    }
    if (value.length > PAGE_TEXT_MAX_LENGTH) {
      return NextResponse.json(
        { error: `Text must be ${PAGE_TEXT_MAX_LENGTH} characters or fewer` },
        { status: 400 }
      );
    }
    // Strip angle brackets so text can never carry markup, even though React escapes output.
    patch[key] = value.replace(/[<>]/g, "").trim();
  }

  updatePageTexts(patch);
  return NextResponse.json({ success: true });
}
