import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import {
  DOCTOR_PHOTO_MAX_BYTES,
  DOCTOR_PHOTO_TYPES,
  getDoctorPhotoDir,
  matchesImageSignature,
} from "@/lib/uploads";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Reject oversized bodies before buffering them into memory.
  const declaredLength = Number(request.headers.get("content-length") || "0");
  if (declaredLength > DOCTOR_PHOTO_MAX_BYTES + 64 * 1024) {
    return NextResponse.json({ error: "Photo must be 3 MB or smaller." }, { status: 413 });
  }

  let file: FormDataEntryValue | null;
  try {
    const formData = await request.formData();
    file = formData.get("file");
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please choose a photo to upload." }, { status: 400 });
  }

  const extension = DOCTOR_PHOTO_TYPES[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: "Only JPG, PNG or WebP images are allowed." },
      { status: 400 }
    );
  }
  if (file.size > DOCTOR_PHOTO_MAX_BYTES) {
    return NextResponse.json(
      { error: "Photo must be 3 MB or smaller." },
      { status: 400 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  // Verify the real file signature; the browser-supplied MIME type is not trusted.
  if (!matchesImageSignature(bytes, extension)) {
    return NextResponse.json(
      { error: "That file is not a valid JPG, PNG or WebP image." },
      { status: 400 }
    );
  }

  const dir = getDoctorPhotoDir();
  const fileName = `${randomUUID()}.${extension}`;
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, fileName), bytes);

  return NextResponse.json({ url: `/uploads/doctors/${fileName}` }, { status: 201 });
}
