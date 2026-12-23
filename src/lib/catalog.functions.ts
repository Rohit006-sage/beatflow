import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { optionalSupabaseAuth, requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Album, Artist, Track, SearchHit, Playlist } from "./db-types";

type AlbumRow = {
  id: string;
  artist_id: string;
  title: string;
  year: number | null;
  cover_url: string | null;
  artists: { name: string } | null;
};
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

const mapAlbum = (a: AlbumRow): Album => ({
  id: a.id,
  artist_id: a.artist_id,
  title: a.title,
  year: a.year,
  cover_url: a.cover_url,
  artist_name: a.artists?.name ?? "",
});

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

export const listArtists = createServerFn({ method: "GET" }).handler(
  async (): Promise<Artist[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("artists").select("*").order("name");
    if (error) throw new Error(error.message);
    return data as Artist[];
  },
);

export const listAlbums = createServerFn({ method: "GET" }).handler(async (): Promise<Album[]> => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("albums")
    .select("id, artist_id, title, year, cover_url, artists(name)")
    .order("year", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as AlbumRow[]).map(mapAlbum);
});

export const listRecentlyAddedTracks = createServerFn({ method: "GET" }).handler(
  async (): Promise<Track[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("tracks")
      .select(
        "id, album_id, artist_id, title, duration_ms, explicit, plays, audio_path, position, artists(name), albums(title, cover_url)",
      )
      .order("created_at", { ascending: false })
      .limit(12);
    if (error) throw new Error(error.message);
    return ((data ?? []) as TrackRow[]).map(mapTrack);
  },
);

export const listTracks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Track[]> => {
    const { supabase } = context;
    const { data, error } = await supabase
      .from("tracks")
      .select(
        "id, album_id, artist_id, title, duration_ms, explicit, plays, audio_path, position, artists(name), albums(title, cover_url)",
      )
      .order("title");
    if (error) throw new Error(error.message);
    return ((data ?? []) as TrackRow[]).map(mapTrack);
  });

export const getArtist = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string() }))
  .handler(
    async ({ data }): Promise<{ artist: Artist | null; tracks: Track[]; albums: Album[] }> => {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const [a, t, al] = await Promise.all([
        supabaseAdmin.from("artists").select("*").eq("id", data.id).maybeSingle(),
        supabaseAdmin
          .from("tracks")
          .select(
            "id, album_id, artist_id, title, duration_ms, explicit, plays, audio_path, position, artists(name), albums(title, cover_url)",
          )
          .eq("artist_id", data.id),
        supabaseAdmin
          .from("albums")
          .select("id, artist_id, title, year, cover_url, artists(name)")
          .eq("artist_id", data.id)
          .order("year", { ascending: false }),
      ]);
      if (a.error) throw new Error(a.error.message);
      if (t.error) throw new Error(t.error.message);
      if (al.error) throw new Error(al.error.message);
      return {
        artist: (a.data as Artist) ?? null,
        tracks: (t.data as TrackRow[]).map(mapTrack),
        albums: (al.data as AlbumRow[]).map(mapAlbum),
      };
    },
  );

export const getAlbum = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string() }))
  .handler(
    async ({ data }): Promise<{ album: Album | null; artist: Artist | null; tracks: Track[] }> => {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const [albumResult, tracksResult] = await Promise.all([
        supabaseAdmin
          .from("albums")
          .select("id, artist_id, title, year, cover_url, artists(name)")
          .eq("id", data.id)
          .maybeSingle(),
        supabaseAdmin
          .from("tracks")
          .select(
            "id, album_id, artist_id, title, duration_ms, explicit, plays, audio_path, position, artists(name), albums(title, cover_url)",
          )
          .eq("album_id", data.id)
          .order("position"),
      ]);
      if (albumResult.error) throw new Error(albumResult.error.message);
      if (tracksResult.error) throw new Error(tracksResult.error.message);
      if (!albumResult.data) return { album: null, artist: null, tracks: [] };
      const album = mapAlbum(albumResult.data as AlbumRow);
      const artistResult = await supabaseAdmin
        .from("artists")
        .select("*")
        .eq("id", album.artist_id)
        .maybeSingle();
      if (artistResult.error) throw new Error(artistResult.error.message);
      return {
        album,
        artist: (artistResult.data as Artist) ?? null,
        tracks: ((tracksResult.data ?? []) as TrackRow[]).map(mapTrack),
      };
    },
  );

export const getPlaylist = createServerFn({ method: "GET" })
  .middleware([optionalSupabaseAuth])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }): Promise<{ playlist: Playlist | null; tracks: Track[] }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const p = await supabaseAdmin.from("playlists").select("*").eq("id", data.id).maybeSingle();
    if (p.error) throw new Error(p.error.message);
    if (!p.data || (!p.data.is_public && p.data.owner_id !== (context?.userId ?? null))) {
      return { playlist: null, tracks: [] };
    }
    const pt = await supabaseAdmin
      .from("playlist_tracks")
      .select(
        "position, tracks(id, album_id, artist_id, title, duration_ms, explicit, plays, audio_path, position, artists(name), albums(title, cover_url))",
      )
      .eq("playlist_id", data.id)
      .order("position");
    if (pt.error) throw new Error(pt.error.message);
    const tracks = ((pt.data ?? []) as { tracks: TrackRow | null }[])
      .map((r) => r.tracks)
      .filter(Boolean)
      .map((r) => mapTrack(r as TrackRow));
    const playlist: Playlist = {
      ...(p.data as Omit<Playlist, "track_count">),
      track_count: tracks.length,
    };
    return { playlist, tracks };
  });

export const listEditorialPlaylists = createServerFn({ method: "GET" }).handler(
  async (): Promise<Playlist[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("playlists")
      .select("*, playlist_tracks(count)")
      .eq("is_editorial", true)
      .eq("is_public", true)
      .order("title");
    if (error) throw new Error(error.message);
    return (
      data as (Omit<Playlist, "track_count"> & { playlist_tracks: { count: number }[] })[]
    ).map((p) => ({
      ...p,
      track_count: p.playlist_tracks?.[0]?.count ?? 0,
    }));
  },
);

export const searchCatalog = createServerFn({ method: "GET" })
  .validator(z.object({ q: z.string().max(200) }))
  .handler(async ({ data }): Promise<SearchHit[]> => {
    const q = data.q.trim();
    if (!q) return [];
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin.rpc("search_catalog", { q });
    if (error) throw new Error(error.message);
    return rows as SearchHit[];
  });
