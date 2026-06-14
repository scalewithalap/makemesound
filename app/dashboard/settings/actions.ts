"use server";

import { createServer, createAdmin } from "@/lib/db/supabase";
import { revalidatePath } from "next/cache";

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: unknown;
}

/**
 * Update display name on the user's profile
 */
export async function updateProfile(
  displayName: string,
): Promise<ActionResponse> {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Unauthorized" };
    }

    if (!displayName || displayName.trim().length === 0) {
      return { success: false, error: "Display name cannot be empty" };
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: displayName.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      console.error("Failed to update profile display name:", error);
      return { success: false, error: error.message };
    }

    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (err) {
    console.error("updateProfile exception:", err);
    const message = err instanceof Error ? err.message : "Server error";
    return { success: false, error: message };
  }
}

/**
 * Verify current password and update to new password
 */
export async function updatePassword(
  currentPassword: string,
  newPassword: string,
): Promise<ActionResponse> {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return { success: false, error: "Unauthorized" };
    }

    // Verify current password by signing in
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (signInError) {
      return { success: false, error: "Incorrect current password" };
    }

    // Update password
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      console.error("Failed to update password:", updateError);
      return { success: false, error: updateError.message };
    }

    return { success: true };
  } catch (err) {
    console.error("updatePassword exception:", err);
    const message = err instanceof Error ? err.message : "Server error";
    return { success: false, error: message };
  }
}

/**
 * Set a new password for the first time (OAuth-only users)
 */
export async function setNewPassword(
  password: string,
): Promise<ActionResponse> {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Unauthorized" };
    }

    // Update password
    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    if (updateError) {
      console.error("Failed to set password:", updateError);
      return { success: false, error: updateError.message };
    }

    return { success: true };
  } catch (err) {
    console.error("setNewPassword exception:", err);
    const message = err instanceof Error ? err.message : "Server error";
    return { success: false, error: message };
  }
}

/**
 * Export all user data as a JSON object
 */
export async function exportUserData(): Promise<ActionResponse> {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Unauthorized" };
    }

    // Fetch profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    // Fetch conversations
    const { data: conversations } = await supabase
      .from("conversations")
      .select("*")
      .eq("user_id", user.id);

    // Fetch messages (using conversations relation to filter by user)
    const { data: messages } = await supabase
      .from("messages")
      .select("*, conversations!inner(user_id)")
      .eq("conversations.user_id", user.id);

    // Fetch favorites
    const { data: favorites } = await supabase
      .from("favorites")
      .select("*")
      .eq("user_id", user.id);

    let templates: unknown[] = [];
    try {
      const { data: tmpl } = await supabase
        .from("templates")
        .select("*")
        .eq("user_id", user.id);
      templates = tmpl || [];
    } catch (e) {
      console.warn("Templates table not queryable or not present:", e);
    }

    // Fetch streaks
    const { data: streaks } = await supabase
      .from("streaks")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    // Fetch email preferences
    const { data: emailPrefs } = await supabase
      .from("email_preferences")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    const exportedData = {
      exported_at: new Date().toISOString(),
      account: {
        id: user.id,
        email: user.email,
        created_at: user.created_at,
        identities: user.identities?.map((id) => ({
          provider: id.provider,
          identity_id: id.id,
          last_sign_in_at: id.last_sign_in_at,
        })),
      },
      profile,
      conversations: conversations || [],
      messages: messages
        ? messages.map((m) => {
            const { ...rest } = m; // remove the joined helper
            return rest;
          })
        : [],
      favorites: favorites || [],
      templates,
      streaks,
      email_preferences: emailPrefs,
    };

    return { success: true, data: exportedData };
  } catch (err) {
    console.error("exportUserData exception:", err);
    const message = err instanceof Error ? err.message : "Server error";
    return { success: false, error: message };
  }
}

/**
 * Delete account and all cascading data from all tables
 */
export async function deleteAccount(
  confirmationText: string,
): Promise<ActionResponse> {
  try {
    if (confirmationText !== "DELETE MY ACCOUNT") {
      return { success: false, error: "Invalid confirmation phrase" };
    }

    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Unauthorized" };
    }

    const userId = user.id;
    const admin = createAdmin();

    // 1. Delete favorites
    await admin.from("favorites").delete().eq("user_id", userId);

    // 2. Delete messages (subquery via conversations ownership)
    const { data: userConvs } = await admin
      .from("conversations")
      .select("id")
      .eq("user_id", userId);

    if (userConvs && userConvs.length > 0) {
      const convIds = userConvs.map((c) => c.id);
      await admin.from("messages").delete().in("conversation_id", convIds);
    }

    // 3. Delete conversations
    await admin.from("conversations").delete().eq("user_id", userId);

    // 4. Delete templates if present
    try {
      await admin.from("templates").delete().eq("user_id", userId);
    } catch (e) {
      console.warn("Could not delete templates:", e);
    }

    // 5. Delete streaks
    await admin.from("streaks").delete().eq("user_id", userId);

    // 6. Delete email preferences
    await admin.from("email_preferences").delete().eq("user_id", userId);

    // 7. Delete profile
    await admin.from("profiles").delete().eq("id", userId);

    // 8. Delete user from auth.users (releasing all identities)
    const { error: authDeleteError } =
      await admin.auth.admin.deleteUser(userId);

    if (authDeleteError) {
      console.error("Failed to delete auth user:", authDeleteError);
      return { success: false, error: authDeleteError.message };
    }

    return { success: true };
  } catch (err) {
    console.error("deleteAccount exception:", err);
    const message = err instanceof Error ? err.message : "Server error";
    return { success: false, error: message };
  }
}
