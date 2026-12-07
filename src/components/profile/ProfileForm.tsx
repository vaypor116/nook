"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Camera, Check, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/media/compress-image";
import type { Profile } from "@/types/database";

interface ProfileFormProps {
  userId: string;
  email: string | null;
  initialProfile: Profile | null;
  mode: "onboarding" | "profile";
  nextPath?: string;
}

const USERNAME_PATTERN = /^[a-z0-9_]{3,30}$/;

export function ProfileForm({
  userId,
  email,
  initialProfile,
  mode,
  nextPath = "/pulse",
}: ProfileFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(
    initialProfile?.display_name ?? ""
  );
  const [username, setUsername] = useState(initialProfile?.username ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialProfile?.avatar_url ?? null
  );
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const initials = (displayName || email || "N")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSavedMessage(null);
    setUploadingAvatar(true);

    try {
      const { blob, mimeType, extension } = await compressImage(file, {
        maxDimension: 512,
        quality: 0.85,
      });

      const supabase = createClient();
      const filePath = `${userId}/avatar.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, blob, {
          contentType: mimeType,
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const bustedUrl = `${urlData.publicUrl}?v=${Date.now()}`;
      setAvatarUrl(bustedUrl);

      if (mode === "profile") {
        await supabase
          .from("profiles")
          .update({ avatar_url: bustedUrl })
          .eq("id", userId);
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not upload avatar image."
      );
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedMessage(null);

    const cleanDisplayName = displayName.trim();
    const cleanUsername = username.trim().toLowerCase();

    if (!cleanDisplayName) {
      setError("Display name is required.");
      return;
    }

    if (!USERNAME_PATTERN.test(cleanUsername)) {
      setError(
        "Username must be 3–30 characters using lowercase letters, numbers, or underscores."
      );
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error: upsertError } = await supabase.from("profiles").upsert(
        {
          id: userId,
          display_name: cleanDisplayName,
          username: cleanUsername,
          bio: bio.trim(),
          avatar_url: avatarUrl,
        },
        { onConflict: "id" }
      );

      if (upsertError) {
        if (upsertError.code === "23505") {
          setError("That @username is already taken. Try another one.");
          return;
        }
        setError(upsertError.message);
        return;
      }

      if (mode === "onboarding") {
        router.push(nextPath);
        router.refresh();
        return;
      }

      setSavedMessage("Profile updated");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]"
    >
      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingAvatar}
            aria-label="Upload profile photo"
            className="group relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-accent-soft text-lg font-semibold text-accent transition-transform active:scale-95"
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={displayName || "Profile avatar"}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials || "N"}</span>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100">
              {uploadingAvatar ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">
            {displayName || "Your profile"}
          </p>
          {email && (
            <p className="truncate text-xs text-ink-muted">{email}</p>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingAvatar}
            className="mt-1 text-xs font-medium text-accent hover:underline"
          >
            {uploadingAvatar ? "Compressing & uploading…" : "Change photo"}
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-3.5">
        <div>
          <label
            htmlFor="profile-display-name"
            className="block text-xs font-medium text-ink-muted"
          >
            Name
          </label>
          <input
            id="profile-display-name"
            type="text"
            required
            maxLength={60}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Ada Okafor"
            className="mt-1 w-full rounded-2xl border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="profile-username"
            className="block text-xs font-medium text-ink-muted"
          >
            Username
          </label>
          <div className="relative mt-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-muted">
              @
            </span>
            <input
              id="profile-username"
              type="text"
              required
              maxLength={30}
              value={username}
              onChange={(e) =>
                setUsername(
                  e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
                )
              }
              placeholder="ada_okafor"
              className="w-full rounded-2xl border border-border bg-bg py-2.5 pl-8 pr-3.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
            />
          </div>
          <p className="mt-1 text-[11px] text-ink-muted">
            Lowercase letters, numbers, and underscores only.
          </p>
        </div>

        <div>
          <label
            htmlFor="profile-bio"
            className="block text-xs font-medium text-ink-muted"
          >
            Short bio <span className="opacity-70">(optional)</span>
          </label>
          <textarea
            id="profile-bio"
            rows={2}
            maxLength={140}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="35mm walks, sourdough, and Sunday hangs."
            className="mt-1 w-full resize-none rounded-2xl border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3.5 rounded-2xl border border-red-300/60 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      )}

      {savedMessage && (
        <p className="mt-3.5 inline-flex w-full items-center gap-1.5 rounded-2xl bg-accent-soft px-3.5 py-2.5 text-xs font-medium text-accent">
          <Check className="h-3.5 w-3.5" />
          {savedMessage}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-2">
        <button
          type="submit"
          disabled={saving || uploadingAvatar}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover active:scale-[0.99] disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : mode === "onboarding" ? (
            "Save & enter Nook"
          ) : (
            "Save profile"
          )}
        </button>

        {mode === "onboarding" && (
          <Link
            href={nextPath}
            className="inline-flex w-full items-center justify-center rounded-2xl px-4 py-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
          >
            Skip for now
          </Link>
        )}
      </div>
    </form>
  );
}
