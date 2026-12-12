import { NextResponse } from "next/server";
import {
  getAuthenticatedHeaderUser,
  getRoleDashboardPath,
} from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";

const ALLOWED_CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  bmp: "image/bmp",
};
const MAX_PROFILE_PICTURE_SIZE = 5 * 1024 * 1024;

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

    let profilePic: File | null = null;
    let profilePicContentType: string | null = null;
    const file = formData.get("profile_pic");

    if (file instanceof File && file.size > 0) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      profilePicContentType = ALLOWED_CONTENT_TYPES[ext] || null;
      if (!profilePicContentType) {
        return NextResponse.json(
          {
            error:
              "Unsupported image format. Use JPEG, PNG, GIF, WEBP, AVIF, or BMP.",
          },
          { status: 400 }
        );
      }

      if (file.size > MAX_PROFILE_PICTURE_SIZE) {
        return NextResponse.json(
          { error: "Profile pictures must be 5 MB or smaller." },
          { status: 413 }
        );
      }

      profilePic = file;
    }

    if (profilePic) {
      await query(
        `CREATE TABLE IF NOT EXISTS user_profile_pictures (
          user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          image_data BYTEA NOT NULL,
          content_type VARCHAR(50) NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`
      );

      await withTransaction(async (client) => {
        await client.query(
          `INSERT INTO user_profile_pictures (user_id, image_data, content_type)
           VALUES ($1, $2, $3)
           ON CONFLICT (user_id) DO UPDATE
           SET image_data = EXCLUDED.image_data,
               content_type = EXCLUDED.content_type,
               updated_at = NOW()`,
          [
            user.id,
            Buffer.from(await profilePic.arrayBuffer()),
            profilePicContentType,
          ]
        );
        await client.query(
          "UPDATE users SET full_name = $1, profile_pic = $2 WHERE id = $3",
          [fullName, "/api/profile/avatar", user.id]
        );
      });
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
