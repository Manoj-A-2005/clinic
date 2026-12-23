import path from "node:path";

export const DOCTOR_PHOTO_MAX_BYTES = 3 * 1024 * 1024;

export const DOCTOR_PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Checks the file's magic bytes against its claimed extension. */
export function matchesImageSignature(bytes: Buffer, extension: string): boolean {
  switch (extension) {
    case "jpg":
      return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "png":
      return (
        bytes.length > 8 &&
        bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
      );
    case "webp":
      return (
        bytes.length > 12 &&
        bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
        bytes.subarray(8, 12).toString("ascii") === "WEBP"
      );
    default:
      return false;
  }
}

/** Folder for uploaded doctor photos: next to the SQLite database (persisted in Docker's /app/data volume). */
export function getDoctorPhotoDir(): string {
  const configured = process.env.DATABASE_PATH || "./data/clinic.db";
  const dbPath = path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
  return path.join(path.dirname(dbPath), "uploads", "doctors");
}
