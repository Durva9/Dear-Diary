
import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { encryptToken } from "@/utils/google/encryption";

export async function GET(request: NextRequest) {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const googleError = searchParams.get("error");

  const savedState = request.cookies.get("google_oauth_state")?.value;

  const clearCookie = (response: NextResponse) => {
    response.cookies.delete("google_oauth_state");
    return response;
  };

  if (googleError) {
    return clearCookie(
      NextResponse.redirect(
        new URL("/dashboard?google=cancelled", baseUrl)
      )
    );
  }

  if (!code || !state || !savedState || state !== savedState) {
    return clearCookie(
      NextResponse.redirect(
        new URL("/dashboard?google=invalid", baseUrl)
      )
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return clearCookie(
      NextResponse.redirect(new URL("/login", baseUrl))
    );
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  try {
    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.refresh_token) {
      throw new Error("Google did not return a refresh token.");
    }

    const encrypted = encryptToken(tokens.refresh_token);

    const admin = createAdminClient();

    const { error: saveError } = await admin
      .from("google_drive_connections")
      .upsert({
        user_id: user.id,
        encrypted_refresh_token: encrypted.encryptedToken,
        encryption_iv: encrypted.iv,
        encryption_tag: encrypted.tag,
        updated_at: new Date().toISOString(),
      });

    if (saveError) {
      throw saveError;
    }

    return clearCookie(
      NextResponse.redirect(
        new URL("/dashboard?google=connected", baseUrl)
      )
    );
  } catch (error) {
    console.error("Google Drive connection error:", error);

    return clearCookie(
      NextResponse.redirect(
        new URL("/dashboard?google=failed", baseUrl)
      )
    );
  }
}
