CREATE OR REPLACE FUNCTION public.add_track_to_playlist(
  p_playlist_id UUID,
  p_track_id TEXT
)
RETURNS INTEGER
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  next_position INTEGER;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.playlists
    WHERE id = p_playlist_id AND owner_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Playlist not found or not owned by user';
  END IF;

  SELECT COALESCE(MAX(position), 0) + 1
  INTO next_position
  FROM public.playlist_tracks
  WHERE playlist_id = p_playlist_id;

  INSERT INTO public.playlist_tracks (playlist_id, track_id, position)
  VALUES (p_playlist_id, p_track_id, next_position)
  ON CONFLICT (playlist_id, track_id) DO NOTHING;

  RETURN next_position;
END;
$$;

CREATE OR REPLACE FUNCTION public.remove_track_from_playlist(
  p_playlist_id UUID,
  p_track_id TEXT
)
RETURNS VOID
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.playlists
    WHERE id = p_playlist_id AND owner_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Playlist not found or not owned by user';
  END IF;

  DELETE FROM public.playlist_tracks
  WHERE playlist_id = p_playlist_id AND track_id = p_track_id;

  WITH ordered AS (
    SELECT track_id, ROW_NUMBER() OVER (ORDER BY position, added_at) AS next_position
    FROM public.playlist_tracks
    WHERE playlist_id = p_playlist_id
  )
  UPDATE public.playlist_tracks pt
  SET position = ordered.next_position
  FROM ordered
  WHERE pt.playlist_id = p_playlist_id AND pt.track_id = ordered.track_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.reorder_playlist_tracks(
  p_playlist_id UUID,
  p_track_ids TEXT[]
)
RETURNS VOID
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  current_track_count INTEGER;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.playlists
    WHERE id = p_playlist_id AND owner_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Playlist not found or not owned by user';
  END IF;

  SELECT COUNT(*) INTO current_track_count
  FROM public.playlist_tracks
  WHERE playlist_id = p_playlist_id;

  IF cardinality(p_track_ids) <> current_track_count THEN
    RAISE EXCEPTION 'Track list does not match playlist contents';
  END IF;

  IF (
    SELECT COUNT(DISTINCT requested.track_id)
    FROM unnest(p_track_ids) AS requested(track_id)
  ) <> current_track_count THEN
    RAISE EXCEPTION 'Track list contains duplicate tracks';
  END IF;

  IF (
    SELECT COUNT(*)
    FROM unnest(p_track_ids) AS requested(track_id)
    JOIN public.playlist_tracks pt
      ON pt.playlist_id = p_playlist_id AND pt.track_id = requested.track_id
  ) <> current_track_count THEN
    RAISE EXCEPTION 'Track list contains invalid tracks';
  END IF;

  UPDATE public.playlist_tracks pt
  SET position = ordering.ordinality
  FROM unnest(p_track_ids) WITH ORDINALITY AS ordering(track_id, ordinality)
  WHERE pt.playlist_id = p_playlist_id AND pt.track_id = ordering.track_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.add_track_to_playlist(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.remove_track_from_playlist(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reorder_playlist_tracks(UUID, TEXT[]) TO authenticated;
