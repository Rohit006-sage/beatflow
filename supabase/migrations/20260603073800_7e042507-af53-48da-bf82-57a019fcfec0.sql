
-- =========================================
-- Shared utilities
-- =========================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- =========================================
-- profiles
-- =========================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users insert own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =========================================
-- artists
-- =========================================
CREATE TABLE public.artists (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  bio TEXT,
  monthly_listeners TEXT,
  cover_url TEXT,
  banner_url TEXT,
  genres TEXT[] NOT NULL DEFAULT '{}',
  search_tsv TSVECTOR,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.artists TO anon, authenticated;
GRANT ALL ON public.artists TO service_role;
ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Artists are public" ON public.artists FOR SELECT USING (true);

CREATE INDEX artists_search_idx ON public.artists USING GIN(search_tsv);
CREATE OR REPLACE FUNCTION public.artists_tsv_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_tsv :=
    setweight(to_tsvector('simple', coalesce(NEW.name,'')), 'A') ||
    setweight(to_tsvector('simple', array_to_string(NEW.genres, ' ')), 'B') ||
    setweight(to_tsvector('simple', coalesce(NEW.bio,'')), 'C');
  RETURN NEW;
END $$ LANGUAGE plpgsql SET search_path = public;
CREATE TRIGGER artists_tsv BEFORE INSERT OR UPDATE ON public.artists
  FOR EACH ROW EXECUTE FUNCTION public.artists_tsv_trigger();
CREATE TRIGGER artists_updated_at BEFORE UPDATE ON public.artists
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================
-- albums
-- =========================================
CREATE TABLE public.albums (
  id TEXT PRIMARY KEY,
  artist_id TEXT NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  year INT,
  cover_url TEXT,
  search_tsv TSVECTOR,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.albums TO anon, authenticated;
GRANT ALL ON public.albums TO service_role;
ALTER TABLE public.albums ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Albums are public" ON public.albums FOR SELECT USING (true);
CREATE INDEX albums_artist_idx ON public.albums(artist_id);
CREATE INDEX albums_search_idx ON public.albums USING GIN(search_tsv);

CREATE OR REPLACE FUNCTION public.albums_tsv_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_tsv := to_tsvector('simple', coalesce(NEW.title,''));
  RETURN NEW;
END $$ LANGUAGE plpgsql SET search_path = public;
CREATE TRIGGER albums_tsv BEFORE INSERT OR UPDATE ON public.albums
  FOR EACH ROW EXECUTE FUNCTION public.albums_tsv_trigger();
CREATE TRIGGER albums_updated_at BEFORE UPDATE ON public.albums
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================
-- tracks
-- =========================================
CREATE TABLE public.tracks (
  id TEXT PRIMARY KEY,
  album_id TEXT NOT NULL REFERENCES public.albums(id) ON DELETE CASCADE,
  artist_id TEXT NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  duration_ms INT NOT NULL DEFAULT 0,
  explicit BOOLEAN NOT NULL DEFAULT false,
  plays TEXT,
  audio_path TEXT,
  position INT NOT NULL DEFAULT 0,
  search_tsv TSVECTOR,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tracks TO anon, authenticated;
GRANT ALL ON public.tracks TO service_role;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tracks are public" ON public.tracks FOR SELECT USING (true);
CREATE INDEX tracks_album_idx ON public.tracks(album_id);
CREATE INDEX tracks_artist_idx ON public.tracks(artist_id);
CREATE INDEX tracks_search_idx ON public.tracks USING GIN(search_tsv);

CREATE OR REPLACE FUNCTION public.tracks_tsv_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_tsv := to_tsvector('simple', coalesce(NEW.title,''));
  RETURN NEW;
END $$ LANGUAGE plpgsql SET search_path = public;
CREATE TRIGGER tracks_tsv BEFORE INSERT OR UPDATE ON public.tracks
  FOR EACH ROW EXECUTE FUNCTION public.tracks_tsv_trigger();
CREATE TRIGGER tracks_updated_at BEFORE UPDATE ON public.tracks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================
-- playlists
-- =========================================
CREATE TABLE public.playlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  cover_url TEXT,
  curator TEXT,
  is_public BOOLEAN NOT NULL DEFAULT true,
  is_editorial BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.playlists TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.playlists TO authenticated;
GRANT ALL ON public.playlists TO service_role;
ALTER TABLE public.playlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public or owned playlists visible"
  ON public.playlists FOR SELECT
  USING (is_public OR owner_id = auth.uid());
CREATE POLICY "Owners insert own playlists"
  ON public.playlists FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners update own playlists"
  ON public.playlists FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners delete own playlists"
  ON public.playlists FOR DELETE USING (auth.uid() = owner_id);

CREATE TRIGGER playlists_updated_at BEFORE UPDATE ON public.playlists
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX playlists_owner_idx ON public.playlists(owner_id);

-- =========================================
-- playlist_tracks
-- =========================================
CREATE TABLE public.playlist_tracks (
  playlist_id UUID NOT NULL REFERENCES public.playlists(id) ON DELETE CASCADE,
  track_id TEXT NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  position INT NOT NULL DEFAULT 0,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (playlist_id, track_id)
);
GRANT SELECT ON public.playlist_tracks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.playlist_tracks TO authenticated;
GRANT ALL ON public.playlist_tracks TO service_role;
ALTER TABLE public.playlist_tracks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Playlist tracks follow parent visibility"
  ON public.playlist_tracks FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.playlists p
    WHERE p.id = playlist_id AND (p.is_public OR p.owner_id = auth.uid())
  ));
CREATE POLICY "Owners write playlist tracks"
  ON public.playlist_tracks FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.playlists p
    WHERE p.id = playlist_id AND p.owner_id = auth.uid()
  ));
CREATE POLICY "Owners update playlist tracks"
  ON public.playlist_tracks FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.playlists p
    WHERE p.id = playlist_id AND p.owner_id = auth.uid()
  ));
CREATE POLICY "Owners delete playlist tracks"
  ON public.playlist_tracks FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.playlists p
    WHERE p.id = playlist_id AND p.owner_id = auth.uid()
  ));
CREATE INDEX playlist_tracks_playlist_idx ON public.playlist_tracks(playlist_id, position);

-- =========================================
-- liked_tracks
-- =========================================
CREATE TABLE public.liked_tracks (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  track_id TEXT NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  liked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, track_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.liked_tracks TO authenticated;
GRANT ALL ON public.liked_tracks TO service_role;
ALTER TABLE public.liked_tracks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own likes" ON public.liked_tracks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own likes" ON public.liked_tracks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own likes" ON public.liked_tracks FOR DELETE USING (auth.uid() = user_id);

-- =========================================
-- Search function
-- =========================================
CREATE OR REPLACE FUNCTION public.search_catalog(q TEXT)
RETURNS TABLE (
  kind TEXT,
  id TEXT,
  title TEXT,
  subtitle TEXT,
  cover_url TEXT,
  rank REAL
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  tsq TSQUERY;
BEGIN
  IF q IS NULL OR length(trim(q)) = 0 THEN
    RETURN;
  END IF;
  tsq := websearch_to_tsquery('simple', q);

  RETURN QUERY
  SELECT 'artist'::TEXT, a.id, a.name, COALESCE(array_to_string(a.genres, ', '), ''),
         a.cover_url, ts_rank(a.search_tsv, tsq) AS rank
  FROM public.artists a WHERE a.search_tsv @@ tsq
  UNION ALL
  SELECT 'album'::TEXT, al.id, al.title, ar.name, al.cover_url, ts_rank(al.search_tsv, tsq)
  FROM public.albums al JOIN public.artists ar ON ar.id = al.artist_id
  WHERE al.search_tsv @@ tsq
  UNION ALL
  SELECT 'track'::TEXT, t.id, t.title, ar.name, al.cover_url, ts_rank(t.search_tsv, tsq)
  FROM public.tracks t
  JOIN public.albums al ON al.id = t.album_id
  JOIN public.artists ar ON ar.id = t.artist_id
  WHERE t.search_tsv @@ tsq
  ORDER BY rank DESC
  LIMIT 50;
END;
$$;
GRANT EXECUTE ON FUNCTION public.search_catalog(TEXT) TO anon, authenticated;
