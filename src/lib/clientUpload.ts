import { apiClient } from "@/lib/apiClient";

export type UploadFolder = "avatars" | "materials" | "exams" | "general";

// Vercel serverless functions reject request bodies above 4.5 MB (413 Content Too Large).
const SERVER_UPLOAD_SAFE_LIMIT_BYTES = 3.8 * 1024 * 1024;

interface PresignResponse {
  directUpload: boolean;
  uploadUrl?: string;
  fileUrl?: string;
}

/**
 * Attempts to upload a file directly to Cloudflare R2 using a presigned PUT URL.
 * Returns the public fileUrl on success, or `null` when callers should fall back to
 * multipart FormData upload (only safe for files <= 3.8 MB).
 */
export async function uploadFileDirectToR2(
  file: File,
  folder: UploadFolder
): Promise<string | null> {
  const contentType = file.type || "application/octet-stream";

  const presign = await apiClient<PresignResponse>("/uploads/presign", {
    method: "POST",
    body: JSON.stringify({
      fileName: file.name,
      contentType,
      folder,
      fileSize: file.size,
    }),
  });

  if (!presign.directUpload || !presign.uploadUrl || !presign.fileUrl) {
    if (file.size > SERVER_UPLOAD_SAFE_LIMIT_BYTES) {
      throw new Error("File is too large (> 4 MB) and direct cloud upload is not configured.");
    }
    return null;
  }

  try {
    const putRes = await fetch(presign.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": contentType,
      },
      body: file,
    });

    if (!putRes.ok) {
      throw new Error(`Cloud storage upload failed (${putRes.status})`);
    }

    return presign.fileUrl;
  } catch (err: any) {
    // Browsers throw TypeError on CORS preflight failures against R2.
    // For small files, gracefully fall back to the server route; for large files, explain CORS.
    if (err?.name === "TypeError" && file.size <= SERVER_UPLOAD_SAFE_LIMIT_BYTES) {
      console.warn("Direct R2 upload failed (likely missing R2 CORS); falling back to server upload.");
      return null;
    }

    if (err?.name === "TypeError") {
      throw new Error(
        "Large file upload (> 4 MB) blocked by Cloudflare R2 CORS policy. Please add CORS rules on your R2 bucket for this domain."
      );
    }

    throw err;
  }
}
