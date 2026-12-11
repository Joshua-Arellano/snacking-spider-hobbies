import { randomUUID } from "node:crypto";
import { isSupabaseAdminConfigured, supabaseEnv } from "@/lib/env";
import { detectImageType } from "@/lib/image-signature";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

/** Returns an error message for a bad upload, or null when it is acceptable. */
export async function validateUpload(file: File): Promise<string | null> {
  if (file.size === 0) return "File is empty.";
  if (file.size > MAX_UPLOAD_BYTES) return "Files must be 8 MB or smaller.";
  if (!ALLOWED_TYPES.has(file.type)) {
    return "Images must be JPEG, PNG, WebP, GIF or AVIF.";
  }

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (detectImageType(header) !== file.type) {
    return "That file does not look like the image type it claims to be.";
  }
  return null;
}

export async function uploadCommissionFile(
  commissionId: string,
  file: File,
): Promise<{ path: string; filename: string }> {
  if (!isSupabaseAdminConfigured) {
    throw new Error("Supabase storage is not configured.");
  }

  const filename = file.name.replace(/[^\w.\- ]+/g, "_").slice(-120) || "upload";
  const path = `${commissionId}/${randomUUID()}-${filename}`;

  const { error } = await createSupabaseAdminClient()
    .storage.from(supabaseEnv.storageBucket)
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) throw new Error(error.message);
  return { path, filename };
}

export async function getFileSignedUrl(
  path: string,
  expiresInSeconds = 3600,
): Promise<string | null> {
  if (!isSupabaseAdminConfigured) return null;

  try {
    const { data, error } = await createSupabaseAdminClient()
      .storage.from(supabaseEnv.storageBucket)
      .createSignedUrl(path, expiresInSeconds);

    return error || !data ? null : data.signedUrl;
  } catch {
    return null;
  }
}
