CREATE TABLE IF NOT EXISTS public.listening_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  track_id TEXT NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  played_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  progress_ms INTEGER NOT NULL DEFAULT 0 CHECK (progress_ms >= 0),
  completed BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS listening_history_user_played_idx
  ON public.listening_history(user_id, played_at DESC);
CREATE INDEX IF NOT EXISTS listening_history_track_played_idx
  ON public.listening_history(track_id, played_at DESC);

ALTER TABLE public.listening_history ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.listening_history TO authenticated;
GRANT ALL ON public.listening_history TO service_role;

DROP POLICY IF EXISTS "Users see own listening history" ON public.listening_history;
CREATE POLICY "Users see own listening history"
  ON public.listening_history
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own listening history" ON public.listening_history;
CREATE POLICY "Users insert own listening history"
  ON public.listening_history
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.get_popular_tracks(limit_count INTEGER DEFAULT 20)
RETURNS TABLE (
  track_id TEXT,
  title TEXT,
  album_id TEXT,
  album_title TEXT,
  artist_id TEXT,
  artist_name TEXT,
  duration_ms INTEGER,
  explicit BOOLEAN,
  plays TEXT,
  audio_path TEXT,
  cover_url TEXT,
  track_position INTEGER,
  play_count BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    t.id,
    t.title,
    t.album_id,
    al.title,
    t.artist_id,
    ar.name,
    t.duration_ms,
    t.explicit,
    t.plays,
    t.audio_path,
    al.cover_url,
    t.position,
    COUNT(h.id)::BIGINT
  FROM public.tracks t
  JOIN public.albums al ON al.id = t.album_id
  JOIN public.artists ar ON ar.id = t.artist_id
  JOIN public.listening_history h ON h.track_id = t.id
  GROUP BY
    t.id,
    t.title,
    t.album_id,
    al.title,
    t.artist_id,
    ar.name,
    t.duration_ms,
    t.explicit,
    t.plays,
    t.audio_path,
    al.cover_url,
    t.position
  ORDER BY COUNT(h.id) DESC, t.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(limit_count, 20), 100));
$$;

CREATE OR REPLACE FUNCTION public.get_recommended_tracks(limit_count INTEGER DEFAULT 20)
RETURNS TABLE (
  track_id TEXT,
  title TEXT,
  album_id TEXT,
  album_title TEXT,
  artist_id TEXT,
  artist_name TEXT,
  duration_ms INTEGER,
  explicit BOOLEAN,
  plays TEXT,
  audio_path TEXT,
  cover_url TEXT,
  track_position INTEGER,
  affinity BIGINT
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  WITH affinity AS (
    SELECT t.artist_id, COUNT(*)::BIGINT AS listens
    FROM public.listening_history h
    JOIN public.tracks t ON t.id = h.track_id
    WHERE h.user_id = auth.uid()
    GROUP BY t.artist_id
  ),
  candidates AS (
    SELECT t.*, a.listens AS artist_affinity
    FROM public.tracks t
    JOIN affinity a ON a.artist_id = t.artist_id
    WHERE NOT EXISTS (
      SELECT 1
      FROM public.listening_history h
      WHERE h.user_id = auth.uid() AND h.track_id = t.id
    )
  )
  SELECT
    c.id,
    c.title,
    c.album_id,
    al.title,
    c.artist_id,
    ar.name,
    c.duration_ms,
    c.explicit,
    c.plays,
    c.audio_path,
    al.cover_url,
    c.position,
    c.artist_affinity
  FROM candidates c
  JOIN public.albums al ON al.id = c.album_id
  JOIN public.artists ar ON ar.id = c.artist_id
  ORDER BY c.artist_affinity DESC, c.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(limit_count, 20), 100));
$$;

GRANT EXECUTE ON FUNCTION public.get_popular_tracks(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_recommended_tracks(INTEGER) TO authenticated;
