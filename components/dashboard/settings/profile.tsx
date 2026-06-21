"use client";

import React, { useState, useRef } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Camera, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { updateProfile } from "@/app/dashboard/settings/actions";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface ProfileSectionProps {
  user: {
    id: string;
    email: string;
    displayName: string;
    avatarUrl: string | null;
    subscriptionTier: string;
  };
}

export default function ProfileSection({ user }: ProfileSectionProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

  // Initials for avatar fallback
  const getInitials = () => {
    if (displayName) return displayName.substring(0, 2).toUpperCase();
    if (user.email) return user.email.substring(0, 2).toUpperCase();
    return "US";
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      showToast("Avatar image size must be less than 2MB. 📁", "error");
      return;
    }

    // Validate type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      showToast(
        "Invalid file type. Only JPEG, PNG and WebP are allowed. 🖼️",
        "error",
      );
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `avatar.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      setUploadProgress(40);

      // Upload file with upsert
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, {
          upsert: true,
          contentType: file.type,
        });

      if (uploadError) {
        throw uploadError;
      }

      setUploadProgress(70);

      // Get public URL
      const {
        data: { publicUrl: newAvatarUrl },
      } = supabase.storage.from("avatars").getPublicUrl(filePath);

      // Append random query param to bust cache
      const cacheBustedUrl = `${newAvatarUrl}?t=${Date.now()}`;

      // Update user profile table
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          avatar_url: cacheBustedUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (updateError) {
        throw updateError;
      }

      setUploadProgress(100);
      setAvatarUrl(cacheBustedUrl);
      showToast("Avatar updated successfully! 📷", "success");

      // Refresh router to propagate changes to sidebar/headers
      router.refresh();
    } catch (err) {
      console.error("Avatar upload failed:", err);
      const message =
        err instanceof Error ? err.message : "Failed to upload avatar.";
      showToast(message, "error");
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  const handleSaveProfile = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!displayName || displayName.trim().length === 0) {
      showToast("Display name cannot be empty.", "error");
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateProfile(displayName);
      if (!res.success) {
        throw new Error(res.error);
      }
      showToast("Profile details updated! ✨", "success");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update profile.";
      showToast(message, "error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b-2 border-border pb-4">
        <h3 className="text-lg font-black text-foreground">Profile Settings</h3>
        <p className="text-xs text-muted-foreground font-semibold">
          Manage your public avatar, display name, and account details.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6 max-w-lg">
        {/* Avatar Upload Container */}
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative group">
            <button
              type="button"
              onClick={handleAvatarClick}
              disabled={isUploading}
              className="w-24 h-24 rounded-full border-2 border-border overflow-hidden bg-muted flex items-center justify-center cursor-pointer shadow-neo transition-all duration-200 group-hover:scale-[1.02] disabled:opacity-50 relative"
            >
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={displayName || "User avatar"}
                  width={96}
                  height={96}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xl font-black text-muted-foreground font-mono">
                  {getInitials()}
                </span>
              )}

              {/* Upload Hover Overlay */}
              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white">
                <Camera className="w-5 h-5 mb-0.5" />
                <span className="text-[8px] font-black uppercase tracking-wider">
                  Change
                </span>
              </div>

              {/* Uploading Spinner */}
              {isUploading && (
                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white z-10">
                  <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
                  <span className="text-[9px] font-mono mt-1 font-bold">
                    {uploadProgress}%
                  </span>
                </div>
              )}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/jpeg, image/png, image/webp"
              onChange={handleFileChange}
            />
          </div>

          <div className="text-center sm:text-left space-y-1">
            <h4 className="text-sm font-black text-foreground">
              Profile Picture
            </h4>
            <p className="text-[11px] text-muted-foreground font-bold leading-normal max-w-xs">
              Supports JPEG, PNG, or WebP. Maximum size 2MB. Your avatar updates
              across the workspace.
            </p>
          </div>
        </div>

        {/* Form Inputs */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-foreground block">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full px-3.5 py-2 rounded-lg border-2 border-border bg-muted text-muted-foreground font-bold text-sm cursor-not-allowed select-all"
            />
            <span className="text-[9px] text-muted-foreground/75 font-semibold block leading-tight">
              Email changes are managed securely through password reset or
              customer support.
            </span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="displayName"
              className="text-[10px] font-black uppercase tracking-wider text-foreground block"
            >
              Display Name
            </label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Alex"
              className="w-full px-3.5 py-2 rounded-lg border-2 border-border bg-background text-foreground font-bold text-sm focus:outline-none focus:ring-0 focus:border-violet-650 transition-colors shadow-neo"
              maxLength={40}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-foreground block">
              Subscription Plan
            </label>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase border-2 border-border shadow-3xs ${
                  user.subscriptionTier.toLowerCase() === "gold"
                    ? "bg-amber-400 text-foreground"
                    : user.subscriptionTier.toLowerCase() === "silver"
                      ? "bg-zinc-350 text-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 fill-current shrink-0" />
                {user.subscriptionTier} Plan
              </span>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2">
          <Button
            type="submit"
            disabled={isSaving || displayName === user.displayName}
            className="w-full sm:w-auto font-black px-6 border-2 border-border shadow-neo transition-all duration-200"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving Changes...
              </>
            ) : (
              "Save Profile"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
