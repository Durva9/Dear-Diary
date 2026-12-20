
import { NextRequest, NextResponse } from "next/server";
import { Readable } from "stream";
import { getUserGoogleDrive } from "@/utils/google/connection";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
  let newFileId: string | null = null;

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

    const drive = await getUserGoogleDrive();
    const formData = await request.formData();

    const file = formData.get("file");
    const date = formData.get("date");

    if (!(file instanceof File) || typeof date !== "string") {
      return NextResponse.json(
        { error: "A photo and date are required." },
        { status: 400 }
      );
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date
    ) {
      return NextResponse.json(
        { error: "Invalid date." },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG and WebP photos are allowed." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Photo must be between 1 byte and 10 MB." },
        { status: 400 }
      );
    }

    const { data: existingPhoto, error: lookupError } =
      await supabase
        .from("memory_jar_photos")
        .select("google_drive_file_id")
        .eq("user_id", user.id)
        .eq("photo_date", date)
        .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    let fileId: string;

    if (existingPhoto) {
      fileId = existingPhoto.google_drive_file_id;

      await drive.files.update({
        fileId,
        requestBody: {
          name: `Memory-Jar-${date}`,
          mimeType: file.type,
        },
        media: {
          mimeType: file.type,
          body: Readable.from([buffer]),
        },
      });
    } else {
      const uploaded = await drive.files.create({
        requestBody: {
          name: `Memory-Jar-${date}`,
          mimeType: file.type,
        },
        media: {
          mimeType: file.type,
          body: Readable.from([buffer]),
        },
        fields: "id",
      });

      if (!uploaded.data.id) {
        throw new Error("Google Drive did not return a file ID.");
      }

      fileId = uploaded.data.id;
      newFileId = fileId;
    }

    const { error: saveError } = await supabase
      .from("memory_jar_photos")
      .upsert(
        {
          user_id: user.id,
          photo_date: date,
          google_drive_file_id: fileId,
          file_name: `Memory-Jar-${date}`,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,photo_date",
        }
      );

    if (saveError) {
      throw saveError;
    }

    return NextResponse.json({
      success: true,
      message: "Memory Jar photo saved successfully.",
      date,
    });
  } catch (error) {
    console.error("Memory Jar upload error:", error);

    if (newFileId) {
      try {
        const drive = await getUserGoogleDrive();
        await drive.files.delete({ fileId: newFileId });
      } catch (cleanupError) {
        console.error("Drive cleanup error:", cleanupError);
      }
    }

    return NextResponse.json(
      { error: "Photo upload failed. Please try again." },
      { status: 500 }
    );
  }
}
