
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getUserGoogleDrive } from "@/utils/google/connection";

export async function DELETE(request: NextRequest) {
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

    const { date } = await request.json();

    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return NextResponse.json(
        { error: "A valid photo date is required." },
        { status: 400 }
      );
    }

    const { data: photo, error: lookupError } = await supabase
      .from("memory_jar_photos")
      .select("google_drive_file_id")
      .eq("user_id", user.id)
      .eq("photo_date", date)
      .maybeSingle();

    if (lookupError) throw lookupError;

    if (!photo) {
      return NextResponse.json(
        { error: "No photo found for this date." },
        { status: 404 }
      );
    }

    const drive = await getUserGoogleDrive();

    await drive.files.delete({
      fileId: photo.google_drive_file_id,
    });

    const { error: deleteError } = await supabase
      .from("memory_jar_photos")
      .delete()
      .eq("user_id", user.id)
      .eq("photo_date", date);

    if (deleteError) throw deleteError;

    return NextResponse.json({
      success: true,
      message: "Photo deleted successfully.",
    });
  } catch (error) {
    console.error("Memory Jar photo deletion error:", error);

    return NextResponse.json(
      { error: "Unable to delete this photo." },
      { status: 500 }
    );
  }
}
