
-- search_catalog: tables it reads are public, so SECURITY INVOKER is safe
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
SECURITY INVOKER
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

-- handle_new_user is invoked only by the trigger on auth.users; revoke direct EXECUTE
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
