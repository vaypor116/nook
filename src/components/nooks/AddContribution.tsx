"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Loader2,
  Mic,
  PenLine,
  Send,
  Square,
  Video,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/media/compress-image";
import { NOOK_MEDIA_BUCKET, buildNookMediaPath } from "@/lib/media/storage";
import { formatDuration } from "@/lib/format";

interface AddContributionProps {
  nookId: string;
  userId: string;
}

type Mode = "idle" | "note" | "recording" | "review";

const MAX_VIDEO_BYTES = 40 * 1024 * 1024;
const MAX_VIDEO_SECONDS = 60;
const MAX_VOICE_SECONDS = 90;
const MAX_NOTE_CHARS = 500;

function extensionFor(file: File, fallback: string) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  return fromName && fromName.length <= 5 ? fromName : fallback;
}

function readVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't read that video."));
    };
    video.src = url;
  });
}

export function AddContribution({ nookId, userId }: AddContributionProps) {
  const router = useRouter();
  const photoInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<Mode>("idle");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [note, setNote] = useState("");

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [voicePreview, setVoicePreview] = useState<string | null>(null);

  // Release the microphone if the component unmounts mid-recording.
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function uploadAndInsert(params: {
    blob: Blob;
    contentType: string;
    filename: string;
    type: "photo" | "video" | "voice";
    durationSec?: number;
    metadata?: Record<string, unknown>;
  }) {
    const supabase = createClient();
    const path = buildNookMediaPath(nookId, userId, params.filename);

    const { error: uploadError } = await supabase.storage
      .from(NOOK_MEDIA_BUCKET)
      .upload(path, params.blob, {
        contentType: params.contentType,
        upsert: false,
      });
    if (uploadError) throw uploadError;

    const { error: insertError } = await supabase.from("contributions").insert({
      nook_id: nookId,
      author_id: userId,
      type: params.type,
      media_url: path,
      duration_sec:
        params.durationSec !== undefined ? Math.round(params.durationSec) : null,
      metadata: params.metadata ?? {},
    });

    if (insertError) {
      // Don't leave an orphaned file behind.
      await supabase.storage.from(NOOK_MEDIA_BUCKET).remove([path]);
      throw insertError;
    }
  }

  function fail(err: unknown) {
    setError(
      err instanceof Error ? err.message : "Something went wrong. Try again."
    );
    setStatus(null);
  }

  async function handlePhotos(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 8);
    e.target.value = "";
    if (files.length === 0) return;

    setError(null);
    setBusy(true);
    try {
      for (let i = 0; i < files.length; i++) {
        setStatus(`Adding photo ${i + 1} of ${files.length}…`);
        const { blob, width, height, mimeType, extension } =
          await compressImage(files[i]);
        await uploadAndInsert({
          blob,
          contentType: mimeType,
          filename: `photo-${Date.now()}-${i}.${extension}`,
          type: "photo",
          metadata: { width, height },
        });
      }
      setStatus(null);
      router.refresh();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function handleVideo(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    if (file.size > MAX_VIDEO_BYTES) {
      setError("That video is over 40 MB. Try a shorter clip.");
      return;
    }

    setBusy(true);
    try {
      setStatus("Checking your clip…");
      const duration = await readVideoDuration(file);
      if (duration > MAX_VIDEO_SECONDS) {
        throw new Error("Clips can be up to 60 seconds long.");
      }
      setStatus("Uploading your clip…");
      await uploadAndInsert({
        blob: file,
        contentType: file.type || "video/mp4",
        filename: `video-${Date.now()}.${extensionFor(file, "mp4")}`,
        type: "video",
        durationSec: duration,
      });
      setStatus(null);
      router.refresh();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveNote() {
    const text = note.trim();
    if (!text) return;

    setError(null);
    setBusy(true);
    const supabase = createClient();
    const { error: insertError } = await supabase.from("contributions").insert({
      nook_id: nookId,
      author_id: userId,
      type: "text",
      text_content: text,
    });
    setBusy(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }
    setNote("");
    setMode("idle");
    router.refresh();
  }

  async function startRecording() {
    setError(null);
    if (typeof MediaRecorder === "undefined") {
      setError("Voice notes aren't supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mime = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime });
        setVoiceBlob(blob);
        setVoicePreview(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        setMode("review");
      };

      recorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setMode("recording");

      timerRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= MAX_VOICE_SECONDS) stopRecording();
          return s + 1;
        });
      }, 1000);
    } catch {
      setError("We couldn't reach your microphone. Check browser permissions.");
    }
  }

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }

  function discardVoice() {
    if (voicePreview) URL.revokeObjectURL(voicePreview);
    setVoiceBlob(null);
    setVoicePreview(null);
    setSeconds(0);
    setMode("idle");
  }

  async function sendVoice() {
    if (!voiceBlob) return;
    setError(null);
    setBusy(true);
    setStatus("Sending your voice note…");
    try {
      const ext = voiceBlob.type.includes("mp4") ? "m4a" : "webm";
      await uploadAndInsert({
        blob: voiceBlob,
        contentType: voiceBlob.type,
        filename: `voice-${Date.now()}.${ext}`,
        type: "voice",
        durationSec: seconds,
      });
      discardVoice();
      setStatus(null);
      router.refresh();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  const actionClass =
    "flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-bg px-2 py-3 text-[11px] font-semibold text-ink transition-transform active:scale-95 disabled:opacity-50";

  return (
    <section className="space-y-3 rounded-3xl border border-border bg-surface p-4 shadow-[var(--shadow-soft)]">
      <p className="text-xs font-semibold text-ink">Add to the Drop Zone</p>

      <input
        ref={photoInput}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handlePhotos}
      />
      <input
        ref={videoInput}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={handleVideo}
      />

      {(mode === "idle" || mode === "note") && (
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => photoInput.current?.click()}
            className={actionClass}
          >
            <Camera className="h-5 w-5 text-accent" />
            Photo
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => videoInput.current?.click()}
            className={actionClass}
          >
            <Video className="h-5 w-5 text-accent" />
            Clip
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={startRecording}
            className={actionClass}
          >
            <Mic className="h-5 w-5 text-accent" />
            Voice
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setMode(mode === "note" ? "idle" : "note")}
            className={actionClass}
          >
            <PenLine className="h-5 w-5 text-accent" />
            Note
          </button>
        </div>
      )}

      {mode === "note" && (
        <div className="space-y-2">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, MAX_NOTE_CHARS))}
            rows={3}
            autoFocus
            placeholder="A thought, a line, a memory…"
            className="w-full resize-none rounded-2xl border border-border bg-bg px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-ink-muted">
              {note.length}/{MAX_NOTE_CHARS}
            </span>
            <button
              type="button"
              onClick={handleSaveNote}
              disabled={busy || note.trim().length === 0}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-accent-ink disabled:opacity-50"
            >
              {busy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Drop it
            </button>
          </div>
        </div>
      )}

      {mode === "recording" && (
        <div className="flex items-center justify-between rounded-2xl bg-accent-soft px-4 py-3">
          <span className="flex items-center gap-2 text-sm font-semibold text-accent">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-danger" />
            {formatDuration(seconds)}
          </span>
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-ink"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop
          </button>
        </div>
      )}

      {mode === "review" && voicePreview && (
        <div className="space-y-2 rounded-2xl bg-accent-soft p-3">
          <audio src={voicePreview} controls className="h-9 w-full" />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={discardVoice}
              disabled={busy}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink"
            >
              <X className="h-3.5 w-3.5" />
              Discard
            </button>
            <button
              type="button"
              onClick={sendVoice}
              disabled={busy}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-accent-ink disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Send
            </button>
          </div>
        </div>
      )}

      {status && (
        <p className="flex items-center gap-2 text-xs font-medium text-ink-muted">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
