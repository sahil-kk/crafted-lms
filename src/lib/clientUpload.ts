import { apiClient } from "@/lib/apiClient";

export type UploadFolder = "avatars" | "materials" | "exams" | "general";

// Vercel serverless functions reject request bodies above 4.5 MB (413 Content Too Large).
const SERVER_UPLOAD_SAFE_LIMIT_BYTES = 3.8 * 1024 * 1024;

interface PresignResponse {
  directUpload: boolean;
  uploadUrl?: string;
  fileUrl?: string;
}

class NetworkOrCorsUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NetworkOrCorsUploadError";
  }
}

function uploadWithXhrProgress(
  uploadUrl: string,
  file: File,
  contentType: string,
  onProgress?: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl, true);
    xhr.setRequestHeader("Content-Type", contentType);

    if (onProgress) {
      onProgress(0);
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
          onProgress(pct);
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        reject(new Error(`Cloud storage upload failed (${xhr.status})`));
      }
    };

    xhr.onerror = () => {
      reject(new NetworkOrCorsUploadError("Network or CORS error during direct upload"));
    };

    xhr.onabort = () => {
      reject(new Error("Upload was canceled"));
    };

    xhr.send(file);
  });
}

/**
 * Attempts to upload a file directly to Cloudflare R2 using a presigned PUT URL.
 * Reports progress via `onProgress` (0-100). Returns the public fileUrl on success,
 * or `null` when callers should fall back to multipart FormData upload (<= 3.8 MB).
 */
export async function uploadFileDirectToR2(
  file: File,
  folder: UploadFolder,
  onProgress?: (percent: number) => void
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
    await uploadWithXhrProgress(presign.uploadUrl, file, contentType, onProgress);
    return presign.fileUrl;
  } catch (err: any) {
    // Browsers fire XHR error on CORS preflight failures against R2.
    // For small files, gracefully fall back to the server route; for large files, explain CORS.
    if (err instanceof NetworkOrCorsUploadError && file.size <= SERVER_UPLOAD_SAFE_LIMIT_BYTES) {
      console.warn("Direct R2 upload failed (likely missing R2 CORS); falling back to server upload.");
      return null;
    }

    if (err instanceof NetworkOrCorsUploadError) {
      throw new Error(
        "Large file upload (> 4 MB) blocked by Cloudflare R2 CORS policy. Please add CORS rules on your R2 bucket for this domain."
      );
    }

    throw err;
  }
}
