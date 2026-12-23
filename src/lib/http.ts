import type { NextRequest } from "next/server";

/**
 * Parses a JSON request body. Returns undefined when the body is missing or
 * malformed, so the caller's schema validation turns it into a clean 400
 * instead of an unhandled 500.
 */
export async function readJsonBody(request: NextRequest | Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}
