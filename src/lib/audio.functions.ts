import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const sanitizeFilename = (name: string) =>
  name
    .replace(/[^\w\-_.]/g, " ")
    .trim()
    .replace(/\s+/g, " ");

const MAX_AUDIO_FILE_SIZE = 50 * 1024 * 1024;
const AUDIO_EXTENSIONS = new Set(["mp3", "wav", "m4a", "ogg", "flac", "aac"]);
const AUDIO_MIME_TYPES = new Set([
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/mp4",
  "audio/aac",
  "audio/ogg",
  "audio/flac",
  "audio/x-flac",
]);
const MIME_TYPES_BY_EXTENSION: Record<string, ReadonlySet<string>> = {
  mp3: new Set(["audio/mpeg"]),
  wav: new Set(["audio/wav", "audio/x-wav"]),
  m4a: new Set(["audio/mp4"]),
  ogg: new Set(["audio/ogg"]),
  flac: new Set(["audio/flac", "audio/x-flac"]),
  aac: new Set(["audio/aac"]),
};

const uploadSchema = z
  .object({
    track_id: z.string().min(1),
    ext: z
      .string()
      .regex(/^[a-zA-Z0-9]+$/, "Invalid extension")
      .max(10)
      .refine((ext) => AUDIO_EXTENSIONS.has(ext.toLowerCase()), "Unsupported audio extension"),
    mime_type: z
      .string()
      .refine((type) => AUDIO_MIME_TYPES.has(type), "Unsupported audio MIME type"),
    size: z.number().int().positive().max(MAX_AUDIO_FILE_SIZE, "Audio file exceeds 50 MB"),
  })
  .superRefine((value, ctx) => {
    const allowedTypes = MIME_TYPES_BY_EXTENSION[value.ext.toLowerCase()];
    if (!allowedTypes?.has(value.mime_type)) {
      ctx.addIssue({
        code: "custom",
        path: ["mime_type"],
        message: "Audio extension and MIME type do not match",
      });
    }
  });

export const getTrackDownloadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ track_id: z.string() }))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: track, error } = await supabase
      .from("tracks")
      .select("title, audio_path, artists(name)")
      .eq("id", data.track_id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!track) throw new Error("Track not found");
    if (!track.audio_path) throw new Error("No audio file available for this track");

    const artistName =
      (track as unknown as { artists?: { name?: string } | null }).artists?.name ?? "Unknown";
    const ext = track.audio_path.split(".").pop() || "mp3";
    const filename = `${sanitizeFilename(track.title)} - ${sanitizeFilename(artistName)}.${ext}`;

    const { data: signed, error: signedError } = await supabase.storage
      .from("audio")
      .createSignedUrl(track.audio_path, 60, { download: filename });

    if (signedError) throw new Error(signedError.message);
    return { download_url: signed.signedUrl, filename };
  });

export const getTrackUploadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(uploadSchema)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: track, error } = await supabase
      .from("tracks")
      .select("id, audio_path")
      .eq("id", data.track_id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!track) throw new Error("Track not found");
    if (track.audio_path) throw new Error("Track already has an audio file");

    const ext = data.ext.toLowerCase();
    const path = `${userId}/${data.track_id}/${Date.now()}.${ext}`;
    const { data: signed, error: signedError } = await supabase.storage
      .from("audio")
      .createSignedUploadUrl(path);
    if (signedError) throw new Error(signedError.message);
    return { path: signed.path, signedUrl: signed.signedUrl, token: signed.token };
  });

export const setTrackAudio = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      track_id: z.string(),
      audio_path: z.string().min(1),
    }),
  )
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const expectedPrefix = `${context.userId}/${data.track_id}/`;
    if (!data.audio_path.startsWith(expectedPrefix)) {
      throw new Error("Invalid audio path");
    }

    const ext = data.audio_path.split(".").pop()?.toLowerCase();
    if (!ext || !AUDIO_EXTENSIONS.has(ext)) {
      throw new Error("Unsupported audio extension");
    }

    const { data: track, error: trackError } = await supabase
      .from("tracks")
      .select("id, audio_path")
      .eq("id", data.track_id)
      .maybeSingle();
    if (trackError) throw new Error(trackError.message);
    if (!track) throw new Error("Track not found");
    if (track.audio_path) throw new Error("Track already has an audio file");

    const folder = `${context.userId}/${data.track_id}`;
    const { data: objects, error: listError } = await supabase.storage.from("audio").list(folder);
    if (listError) throw new Error(listError.message);
    const fileName = data.audio_path.slice(folder.length + 1);
    if (!objects?.some((object) => object.name === fileName)) {
      throw new Error("Uploaded audio file not found");
    }

    const { data: updated, error } = await supabase
      .from("tracks")
      .update({ audio_path: data.audio_path })
      .eq("id", data.track_id)
      .select("id")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!updated) throw new Error("Track audio update was not permitted");
    return { ok: true };
  });
