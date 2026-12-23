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

type RpcTrackRow = {
  track_id: string;
  title: string;
  album_id: string;
  album_title: string;
  artist_id: string;
  artist_name: string;
  duration_ms: number;
  explicit: boolean;
  plays: string | null;
  audio_path: string | null;
  cover_url: string | null;
  track_position: number;
};

const mapTrack = (track: TrackRow): Track => ({
  id: track.id,
  album_id: track.album_id,
  artist_id: track.artist_id,
  title: track.title,
  duration_ms: track.duration_ms,
  explicit: track.explicit,
  plays: track.plays,
  position: track.position,
  audio_path: track.audio_path ?? undefined,
  artist_name: track.artists?.name ?? "",
  album_title: track.albums?.title ?? "",
  cover_url: track.albums?.cover_url ?? null,
});

const mapRpcTrack = (track: RpcTrackRow): Track => ({
  id: track.track_id,
  album_id: track.album_id,
  artist_id: track.artist_id,
  title: track.title,
  duration_ms: track.duration_ms,
  explicit: track.explicit,
  plays: track.plays,
  position: track.track_position,
  audio_path: track.audio_path ?? undefined,
  artist_name: track.artist_name,
  album_title: track.album_title,
  cover_url: track.cover_url,
});

export const recordListening = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      track_id: z.string().min(1),
      progress_ms: z.number().int().nonnegative(),
      completed: z.boolean(),
    }),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("listening_history").insert({
      user_id: context.userId,
      track_id: data.track_id,
      progress_ms: data.progress_ms,
      completed: data.completed,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listRecentlyPlayed = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Track[]> => {
    const { data, error } = await context.supabase
      .from("listening_history")
      .select(
        "track_id, tracks(id, album_id, artist_id, title, duration_ms, explicit, plays, audio_path, position, artists(name), albums(title, cover_url))",
      )
      .eq("user_id", context.userId)
      .order("played_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);

    const seen = new Set<string>();
    return ((data ?? []) as { track_id: string; tracks: TrackRow | null }[])
      .filter((row) => {
        if (seen.has(row.track_id) || !row.tracks) return false;
        seen.add(row.track_id);
        return true;
      })
      .map((row) => mapTrack(row.tracks as TrackRow))
      .slice(0, 20);
  });

export const listPopularTracks = createServerFn({ method: "GET" }).handler(
  async (): Promise<Track[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("get_popular_tracks", {
      limit_count: 20,
    });
    if (error) throw new Error(error.message);
    return ((data ?? []) as RpcTrackRow[]).map(mapRpcTrack);
  },
);

export const listRecommendedTracks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Track[]> => {
    const { data, error } = await context.supabase.rpc("get_recommended_tracks", {
      limit_count: 20,
    });
    if (error) throw new Error(error.message);
    return ((data ?? []) as RpcTrackRow[]).map(mapRpcTrack);
  });
