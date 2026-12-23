ALTER TABLE public.artists
  ADD CONSTRAINT artists_name_not_empty CHECK (length(btrim(name)) > 0);

ALTER TABLE public.albums
  ADD CONSTRAINT albums_title_not_empty CHECK (length(btrim(title)) > 0),
  ADD CONSTRAINT albums_year_valid CHECK (year IS NULL OR year BETWEEN 1900 AND 2100);

ALTER TABLE public.tracks
  ADD CONSTRAINT tracks_title_not_empty CHECK (length(btrim(title)) > 0),
  ADD CONSTRAINT tracks_duration_nonnegative CHECK (duration_ms >= 0),
  ADD CONSTRAINT tracks_position_nonnegative CHECK (position >= 0);

ALTER TABLE public.playlists
  ADD CONSTRAINT playlists_title_not_empty CHECK (length(btrim(title)) > 0);

ALTER TABLE public.playlist_tracks
  ADD CONSTRAINT playlist_tracks_position_nonnegative CHECK (position >= 0);

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_display_name_length CHECK (
    display_name IS NULL OR char_length(display_name) <= 60
  ),
  ADD CONSTRAINT profiles_bio_length CHECK (
    bio IS NULL OR char_length(bio) <= 500
  );

CREATE OR REPLACE FUNCTION public.ensure_track_album_artist_matches()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.albums
    WHERE id = NEW.album_id AND artist_id = NEW.artist_id
  ) THEN
    RAISE EXCEPTION 'Track artist does not match album artist';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tracks_album_artist_consistency ON public.tracks;
CREATE TRIGGER tracks_album_artist_consistency
  BEFORE INSERT OR UPDATE OF album_id, artist_id ON public.tracks
  FOR EACH ROW
  EXECUTE FUNCTION public.ensure_track_album_artist_matches();

CREATE INDEX IF NOT EXISTS tracks_created_at_idx
  ON public.tracks(created_at DESC);
CREATE INDEX IF NOT EXISTS playlists_public_editorial_idx
  ON public.playlists(is_editorial, is_public, title);
CREATE INDEX IF NOT EXISTS liked_tracks_user_liked_at_idx
  ON public.liked_tracks(user_id, liked_at DESC);
