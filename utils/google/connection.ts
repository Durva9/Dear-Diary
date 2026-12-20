
import "server-only";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { decryptToken } from "@/utils/google/encryption";
import { getGoogleDriveClient } from "@/utils/google/drive";

export async function getUserGoogleDrive() {
  // Verify the logged-in user using their normal session.
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please log in to access Google Drive.");
  }

  // Read the encrypted token through the private server connection.
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("google_drive_connections")
    .select(
      "encrypted_refresh_token, encryption_iv, encryption_tag"
    )
    .eq("user_id", user.id)
    .single();

  if (error || !data) {
    throw new Error("Google Drive is not connected.");
  }

  const refreshToken = decryptToken(
    data.encrypted_refresh_token,
    data.encryption_iv,
    data.encryption_tag
  );

  return getGoogleDriveClient(refreshToken);
}
