import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Playlist } from "./db-types";

export const listMyPlaylists = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Playlist[]> => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("playlists")
      .select("*, playlist_tracks(count)")
      .eq("owner_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (
      data as (Omit<Playlist, "track_count"> & { playlist_tracks: { count: number }[] })[]
    ).map((p) => ({ ...p, track_count: p.playlist_tracks?.[0]?.count ?? 0 }));
  });

export const createPlaylist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ title: z.string().min(1).max(100) }))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: row, error } = await supabase
      .from("playlists")
      .insert({
        owner_id: userId,
        title: data.title,
        description: "",
        cover_url: `https://picsum.photos/seed/${encodeURIComponent(data.title + Date.now())}/600/600`,
        curator: "YOU",
        is_public: false,
        is_editorial: false,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id as string };
  });

export const updatePlaylist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      id: z.string().uuid(),
      title: z.string().min(1).max(100).optional(),
      description: z.string().max(500).optional(),
      cover_url: z.string().url().optional().nullable(),
      is_public: z.boolean().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { id, ...patch } = data;
    const { data: updated, error } = await supabase
      .from("playlists")
      .update(patch)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!updated) throw new Error("Playlist not found or not owned by user");
    return { ok: true };
  });

export const deletePlaylist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: deleted, error } = await supabase
      .from("playlists")
      .delete()
      .eq("id", data.id)
      .select("id")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!deleted) throw new Error("Playlist not found or not owned by user");
    return { ok: true };
  });

export const addTrackToPlaylist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ playlist_id: z.string().uuid(), track_id: z.string() }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("add_track_to_playlist", {
      p_playlist_id: data.playlist_id,
      p_track_id: data.track_id,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const removeTrackFromPlaylist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ playlist_id: z.string().uuid(), track_id: z.string() }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("remove_track_from_playlist", {
      p_playlist_id: data.playlist_id,
      p_track_id: data.track_id,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const reorderPlaylistTracks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    z.object({
      playlist_id: z.string().uuid(),
      track_ids: z.array(z.string()).max(500),
    }),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("reorder_playlist_tracks", {
      p_playlist_id: data.playlist_id,
      p_track_ids: data.track_ids,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
