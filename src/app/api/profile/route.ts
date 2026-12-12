import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import {
  getAuthenticatedHeaderUser,
  getRoleDashboardPath,
} from "@/lib/auth";
import { query } from "@/lib/db";

const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  "avif",
  "bmp",
]);

export async function POST(req: Request) {
  const user = await getAuthenticatedHeaderUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const fullNameRaw = formData.get("full_name");
    const fullName =
      typeof fullNameRaw === "string" ? fullNameRaw.trim() : "";

    if (!fullName) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }

    let profilePicPath: string | null = null;
    const file = formData.get("profile_pic");

    if (file instanceof File && file.size > 0) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      if (ALLOWED_EXTENSIONS.has(ext)) {
        const fileName = `user_${user.id}_${Date.now()}.${ext}`;
        const uploadsDir = path.join(process.cwd(), "public", "uploads");
        await mkdir(uploadsDir, { recursive: true });
        const arrayBuffer = await file.arrayBuffer();
        await writeFile(
          path.join(uploadsDir, fileName),
          Buffer.from(arrayBuffer)
        );
        profilePicPath = `/uploads/${fileName}`;
      } else {
        return NextResponse.json(
          {
            error:
              "Unsupported image format. Use JPEG, PNG, GIF, WEBP, AVIF, or BMP.",
          },
          { status: 400 }
        );
      }
    }

    if (profilePicPath) {
      await query(
        "UPDATE users SET full_name = $1, profile_pic = $2 WHERE id = $3",
        [fullName, profilePicPath, user.id]
      );
    } else {
      await query("UPDATE users SET full_name = $1 WHERE id = $2", [
        fullName,
        user.id,
      ]);
    }

    return NextResponse.json({
      ok: true,
      redirectTo: `${getRoleDashboardPath(user.role)}?profile_updated=1`,
    });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json(
      { error: "Error updating profile signature." },
      { status: 500 }
    );
  }
}
