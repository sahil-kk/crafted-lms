import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export type R2Folder = "avatars" | "materials" | "exams" | "general";

const isR2Configured = Boolean(
  process.env.R2_ACCOUNT_ID &&
  process.env.R2_ACCESS_KEY_ID &&
  process.env.R2_SECRET_ACCESS_KEY &&
  process.env.R2_BUCKET_NAME
);

const r2Client = isR2Configured
  ? new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
      },
    })
  : null;

export function isR2StorageConfigured(): boolean {
  return Boolean(isR2Configured && r2Client);
}

function buildR2Key(fileName: string, folder: R2Folder): string {
  const cleanFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
  return `${folder}/${Date.now()}-${cleanFileName}`;
}

function getR2PublicUrl(key: string): string {
  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");
  if (publicUrl) {
    return `${publicUrl}/${key}`;
  }
  return `https://${process.env.R2_BUCKET_NAME}.${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${key}`;
}

/**
 * Generates a short-lived presigned PUT URL so browsers can upload large files directly to Cloudflare R2
 * without hitting serverless payload size limits.
 */
export async function createPresignedR2UploadUrl(params: {
  fileName: string;
  contentType?: string;
  folder?: R2Folder;
  expiresInSeconds?: number;
}): Promise<{ uploadUrl: string; fileUrl: string; key: string } | null> {
  if (!isR2Configured || !r2Client) {
    return null;
  }

  const folder = params.folder || "general";
  const key = buildR2Key(params.fileName, folder);
  const contentType = params.contentType || "application/octet-stream";

  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(r2Client, command, {
    expiresIn: params.expiresInSeconds ?? 300,
  });

  return {
    uploadUrl,
    fileUrl: getR2PublicUrl(key),
    key,
  };
}

export async function uploadToR2(
  file: File,
  folder: R2Folder = "general"
): Promise<string> {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  if (isR2Configured && r2Client) {
    const key = buildR2Key(file.name, folder);

    await r2Client.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: file.type || "application/octet-stream",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );

    return getR2PublicUrl(key);
  }

  // Fallback: return base64 data URL
  const base64 = buffer.toString("base64");
  return `data:${file.type || "application/octet-stream"};base64,${base64}`;
}
