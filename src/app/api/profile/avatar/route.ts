import { NextResponse } from "next/server";
import { getAuthenticatedHeaderUser } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  const user = await getAuthenticatedHeaderUser();
  if (!user) {
    return new NextResponse(null, { status: 401 });
  }

  const { rows } = await query<{
    image_data: Buffer;
    content_type: string;
  }>(
    "SELECT image_data, content_type FROM user_profile_pictures WHERE user_id = $1 LIMIT 1",
    [user.id]
  );
  const profilePicture = rows[0];
  if (!profilePicture) {
    return new NextResponse(null, { status: 404 });
  }

  return new NextResponse(new Uint8Array(profilePicture.image_data), {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": profilePicture.content_type,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
