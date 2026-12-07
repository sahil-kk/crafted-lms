import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { createPresignedR2UploadUrl, isR2StorageConfigured, R2Folder } from "@/lib/r2";

const ALLOWED_FOLDERS: R2Folder[] = ["avatars", "materials", "exams", "general"];
const MAX_DIRECT_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB

// POST /api/uploads/presign
// Generates a presigned R2 PUT URL for direct browser uploads (bypasses 4.5MB serverless body limit).
export async function POST(req: NextRequest) {
  try {
    const authResult = requireAuth(req);
    if (authResult.error) return authResult.error;

    const body = await req.json();
    const fileName = typeof body.fileName === "string" ? body.fileName.trim() : "";
    const contentType =
      typeof body.contentType === "string" && body.contentType.trim()
        ? body.contentType.trim()
        : "application/octet-stream";
    const folder: R2Folder = ALLOWED_FOLDERS.includes(body.folder) ? body.folder : "general";
    const fileSize = typeof body.fileSize === "number" ? body.fileSize : 0;

    // Only admins & teachers may upload course materials or exam papers
    if ((folder === "materials" || folder === "exams") && !["admin", "teacher"].includes(authResult.user.role)) {
      return NextResponse.json({ message: "Access forbidden" }, { status: 403 });
    }

    if (!fileName) {
      return NextResponse.json({ message: "fileName is required" }, { status: 400 });
    }

    if (fileSize > MAX_DIRECT_UPLOAD_BYTES) {
      return NextResponse.json(
        { message: "File exceeds maximum allowed size of 100 MB" },
        { status: 400 }
      );
    }

    if (!isR2StorageConfigured()) {
      return NextResponse.json({ directUpload: false });
    }

    const signed = await createPresignedR2UploadUrl({
      fileName,
      contentType,
      folder,
    });

    if (!signed) {
      return NextResponse.json({ directUpload: false });
    }

    return NextResponse.json({
      directUpload: true,
      uploadUrl: signed.uploadUrl,
      fileUrl: signed.fileUrl,
      key: signed.key,
    });
  } catch (err: any) {
    console.error("Presign upload URL error:", err);
    return NextResponse.json(
      { message: err.message || "Failed to prepare upload URL" },
      { status: 500 }
    );
  }
}
