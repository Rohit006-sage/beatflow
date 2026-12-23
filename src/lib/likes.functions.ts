import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Track } from "./db-types";

type TrackRow = {
  id: string;
  album_id: string;
  artist_id: string;
  title: string;
  duration_ms: number;
  explicit: boolean;
  plays: string | null;
  audio_path: string | null;
  position: number;
  artists: { name: string } | null;
  albums: { title: string; cover_url: string | null } | null;
};

const mapTrack = (t: TrackRow): Track => ({
  id: t.id,
  album_id: t.album_id,
  artist_id: t.artist_id,
  title: t.title,
  duration_ms: t.duration_ms,
  explicit: t.explicit,
  plays: t.plays,
  position: t.position,
  audio_path: t.audio_path ?? undefined,
  artist_name: t.artists?.name ?? "",
  album_title: t.albums?.title ?? "",
  cover_url: t.albums?.cover_url ?? null,
});

export const listLiked = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ ids: string[]; tracks: Track[] }> => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("liked_tracks")
      .select(
        "track_id, tracks(id, album_id, artist_id, title, duration_ms, explicit, plays, audio_path, position, artists(name), albums(title, cover_url))",
      )
      .eq("user_id", userId)
      .order("liked_at", { ascending: false });
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as { track_id: string; tracks: TrackRow | null }[];
    const tracks = rows
      .map((r) => r.tracks)
      .filter(Boolean)
      .map((r) => mapTrack(r as TrackRow));
    return { ids: rows.map((r) => r.track_id), tracks };
  });

export const toggleLike = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ track_id: z.string(), liked: z.boolean() }))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (data.liked) {
      const { error } = await supabase
        .from("liked_tracks")
        .insert({ user_id: userId, track_id: data.track_id });
      if (error && !error.message.includes("duplicate")) throw new Error(error.message);
    } else {
      const { error } = await supabase
        .from("liked_tracks")
        .delete()
        .eq("user_id", userId)
        .eq("track_id", data.track_id);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });
