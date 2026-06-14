"use server";

import { createAdmin } from "@/lib/db/supabase";
import { revalidatePath } from "next/cache";

export async function updateUserTier(userId: string, tier: string, type: string) {
  try {
    const supabase = createAdmin();
    const { error } = await supabase
      .from("profiles")
      .update({
        subscription_tier: tier,
        subscription_type: type,
        subscription_id: null, // Clear subscription ID to mark manual override
      })
      .eq("id", userId);

    if (error) {
      console.error("Failed to update user tier in DB:", error);
      return { success: false, error: error.message };
    }
    
    revalidatePath("/admin/users");
    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    console.error("updateUserTier exception:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
