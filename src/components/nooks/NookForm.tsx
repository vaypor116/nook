"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Globe, ImagePlus, Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/media/compress-image";
import { NOOK_MEDIA_BUCKET, buildNookMediaPath } from "@/lib/media/storage";
import {
  INTEREST_SUGGESTIONS,
  NOOK_EMOJIS,
  NOOK_VIBES,
  slugifyNookName,
} from "@/lib/nooks/constants";
import type { Nook } from "@/types/database";

interface NookFormProps {
  userId: string;
  mode: "create" | "edit";
  nook?: Nook;
  /** Signed URL of the current cover (edit mode). */
  coverPreviewUrl?: string | null;
}

const MAX_TAGS = 5;
const MAX_COVER_BYTES = 15 * 1024 * 1024;

const inputClass =
  "w-full rounded-2xl border border-border bg-bg px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40";

export function NookForm({
  userId,
  mode,
  nook,
  coverPreviewUrl = null,
}: NookFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(nook?.name ?? "");
  const [description, setDescription] = useState(nook?.description ?? "");
  const [emoji, setEmoji] = useState(nook?.emoji ?? NOOK_EMOJIS[0]);
  const [vibe, setVibe] = useState(nook?.vibe ?? NOOK_VIBES[0]);
  const [tags, setTags] = useState<string[]>(nook?.interest_tags ?? []);
  const [city, setCity] = useState(nook?.city ?? "");
  const [country, setCountry] = useState(nook?.country ?? "");
  const [isPublic, setIsPublic] = useState(nook?.is_public ?? true);

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    coverPreviewUrl
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleCoverChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file for the cover.");
      return;
    }
    if (file.size > MAX_COVER_BYTES) {
      setError("That image is too large. Please pick one under 15 MB.");
      return;
    }

    setError(null);
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  }

  function toggleTag(tag: string) {
    setTags((current) => {
      if (current.includes(tag)) return current.filter((t) => t !== tag);
      if (current.length >= MAX_TAGS) return current;
      return [...current, tag];
    });
  }

  async function uploadCover(
    supabase: ReturnType<typeof createClient>,
    nookId: string,
    file: File
  ): Promise<string> {
    const { blob, mimeType, extension } = await compressImage(file, {
      maxDimension: 1600,
      quality: 0.82,
    });
    const path = buildNookMediaPath(
      nookId,
      userId,
      `cover-${Date.now()}.${extension}`
    );
    const { error: uploadError } = await supabase.storage
      .from(NOOK_MEDIA_BUCKET)
      .upload(path, blob, { contentType: mimeType, upsert: false });
    if (uploadError) throw uploadError;
    return path;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setError("Give your Nook a name between 2 and 60 characters.");
      return;
    }

    setSaving(true);
    const supabase = createClient();

    const fields = {
      name: trimmedName,
      description: description.trim(),
      emoji,
      vibe,
      interest_tags: tags,
      city: city.trim() || null,
      country: country.trim() || null,
      is_public: isPublic,
    };

    try {
      let nookId = nook?.id ?? "";
      let coverFailed = false;

      if (mode === "create") {
        let created: { id: string } | null = null;
        let lastError: { code?: string; message: string } | null = null;

        // Retry a couple of times in the unlikely event of a slug collision.
        for (let attempt = 0; attempt < 3 && !created; attempt++) {
          const { data, error: insertError } = await supabase
            .from("nooks")
            .insert({
              ...fields,
              slug: slugifyNookName(trimmedName),
              created_by: userId,
            })
            .select("id")
            .single();

          if (insertError) {
            lastError = insertError;
            if (insertError.code !== "23505") break;
          } else {
            created = data as { id: string };
          }
        }

        if (!created) {
          throw new Error(lastError?.message ?? "Could not create your Nook.");
        }
        nookId = created.id;
      } else {
        const { error: updateError } = await supabase
          .from("nooks")
          .update(fields)
          .eq("id", nookId);
        if (updateError) throw updateError;
      }

      if (coverFile) {
        try {
          const path = await uploadCover(supabase, nookId, coverFile);
          const { error: coverError } = await supabase
            .from("nooks")
            .update({ cover_url: path })
            .eq("id", nookId);
          if (coverError) throw coverError;
        } catch {
          coverFailed = true;
        }
      }

      router.push(`/nooks/${nookId}${coverFailed ? "?notice=cover" : ""}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Cover */}
      <div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="group relative flex h-40 w-full items-center justify-center overflow-hidden rounded-3xl border border-dashed border-border bg-surface-muted text-ink-muted transition-colors hover:border-accent/60"
        >
          {coverPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverPreview}
              alt="Cover preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex flex-col items-center gap-2 text-xs font-medium">
              <ImagePlus className="h-6 w-6" />
              Add a cover photo
            </span>
          )}
          {coverPreview && (
            <span className="absolute bottom-2 right-2 rounded-full bg-surface/90 px-3 py-1 text-[11px] font-medium text-ink backdrop-blur-sm">
              Change
            </span>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleCoverChange}
        />
      </div>

      {/* Name + description */}
      <div className="space-y-3 rounded-3xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
        <div>
          <label
            htmlFor="nook-name"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Name
          </label>
          <input
            id="nook-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            placeholder="Lagos Film Club"
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor="nook-description"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            What&apos;s it about?
          </label>
          <textarea
            id="nook-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={280}
            rows={3}
            placeholder="A few friends sharing golden-hour photos and film rolls."
            className={`${inputClass} resize-none`}
          />
          <p className="mt-1 text-right text-[11px] text-ink-muted">
            {description.length}/280
          </p>
        </div>
      </div>

      {/* Emoji + vibe */}
      <div className="space-y-4 rounded-3xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
        <div>
          <p className="mb-2 text-xs font-semibold text-ink">Pick an emoji</p>
          <div className="flex flex-wrap gap-2">
            {NOOK_EMOJIS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setEmoji(item)}
                aria-pressed={emoji === item}
                className={`flex h-11 w-11 items-center justify-center rounded-2xl text-xl transition-all active:scale-95 ${
                  emoji === item
                    ? "bg-accent-soft ring-2 ring-accent"
                    : "bg-surface-muted"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-ink">Vibe</p>
          <div className="flex flex-wrap gap-2">
            {NOOK_VIBES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setVibe(item)}
                aria-pressed={vibe === item}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  vibe === item
                    ? "bg-accent text-accent-ink"
                    : "border border-border bg-bg text-ink-muted"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-ink">
            Interests{" "}
            <span className="font-normal text-ink-muted">
              (up to {MAX_TAGS})
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {INTEREST_SUGGESTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleTag(item)}
                aria-pressed={tags.includes(item)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  tags.includes(item)
                    ? "bg-accent text-accent-ink"
                    : "border border-border bg-bg text-ink-muted"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="grid grid-cols-2 gap-3 rounded-3xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
        <div>
          <label
            htmlFor="nook-city"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            City
          </label>
          <input
            id="nook-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            maxLength={60}
            placeholder="Abuja"
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor="nook-country"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Country
          </label>
          <input
            id="nook-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            maxLength={60}
            placeholder="Nigeria"
            className={inputClass}
          />
        </div>
      </div>

      {/* Visibility */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setIsPublic(true)}
          aria-pressed={isPublic}
          className={`rounded-3xl border p-4 text-left transition-colors ${
            isPublic
              ? "border-accent bg-accent-soft"
              : "border-border bg-surface"
          }`}
        >
          <Globe className="h-5 w-5 text-accent" />
          <p className="mt-2 text-sm font-semibold text-ink">Public</p>
          <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
            Anyone can find and view this Nook.
          </p>
        </button>
        <button
          type="button"
          onClick={() => setIsPublic(false)}
          aria-pressed={!isPublic}
          className={`rounded-3xl border p-4 text-left transition-colors ${
            !isPublic
              ? "border-accent bg-accent-soft"
              : "border-border bg-surface"
          }`}
        >
          <Lock className="h-5 w-5 text-accent" />
          <p className="mt-2 text-sm font-semibold text-ink">Private</p>
          <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
            Only members can see inside.
          </p>
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl bg-red-500/10 px-4 py-3 text-xs font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60"
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        {saving
          ? mode === "create"
            ? "Creating…"
            : "Saving…"
          : mode === "create"
            ? "Create Nook"
            : "Save changes"}
      </button>
    </form>
  );
}
