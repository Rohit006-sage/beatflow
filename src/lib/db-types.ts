export type Artist = {
  id: string;
  name: string;
  bio: string | null;
  monthly_listeners: string | null;
  cover_url: string | null;
  banner_url: string | null;
  genres: string[];
};

export type Album = {
  id: string;
  artist_id: string;
  artist_name: string;
  title: string;
  year: number | null;
  cover_url: string | null;
};

export type Track = {
  id: string;
  album_id: string;
  album_title: string;
  artist_id: string;
  artist_name: string;
  title: string;
  duration_ms: number;
  explicit: boolean;
  plays: string | null;
  cover_url: string | null;
  position: number;
  audio_path?: string;
};

export type Playlist = {
  id: string;
  owner_id: string | null;
  title: string;
  description: string | null;
  cover_url: string | null;
  curator: string | null;
  is_public: boolean;
  is_editorial: boolean;
  track_count: number;
};

export type Profile = {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
};

export type SearchHit = {
  kind: "artist" | "album" | "track";
  id: string;
  title: string;
  subtitle: string;
  cover_url: string | null;
  rank: number;
};

export const formatDuration = (ms: number) => {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
};
