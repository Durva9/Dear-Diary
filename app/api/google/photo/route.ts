
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getUserGoogleDrive } from "@/utils/google/connection";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    const date = request.nextUrl.searchParams.get("date");

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "A valid photo date is required." },
        { status: 400 }
      );
    }

    const { data: photo, error } = await supabase
      .from("memory_jar_photos")
      .select("google_drive_file_id")
      .eq("user_id", user.id)
      .eq("photo_date", date)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!photo) {
      return NextResponse.json(
        { error: "No photo found for this date." },
        { status: 404 }
      );
    }

    const drive = await getUserGoogleDrive();

    const response = await drive.files.get(
      {
        fileId: photo.google_drive_file_id,
        alt: "media",
      },
      { responseType: "arraybuffer" }
    );

    const imageBuffer = Buffer.from(response.data as ArrayBuffer);

    return new NextResponse(imageBuffer, {
      headers: {
        "Content-Type": response.headers["content-type"] || "image/jpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Memory Jar photo retrieval error:", error);

    return NextResponse.json(
      { error: "Unable to load this photo." },
      { status: 500 }
    );
  }
}
