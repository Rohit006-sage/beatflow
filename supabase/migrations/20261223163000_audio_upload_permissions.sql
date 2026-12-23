DROP POLICY IF EXISTS "Authenticated users can add audio to tracks without audio"
  ON public.tracks;

REVOKE UPDATE ON public.tracks FROM anon, authenticated;

CREATE POLICY "Users attach own uploaded audio to tracks without audio"
  ON public.tracks
  FOR UPDATE
  TO authenticated
  USING (audio_path IS NULL)
  WITH CHECK (
    audio_path IS NOT NULL
    AND split_part(audio_path, '/', 1) = auth.uid()::text
    AND split_part(audio_path, '/', 2) = id
    AND split_part(audio_path, '/', 3) <> ''
  );

GRANT UPDATE (audio_path) ON public.tracks TO authenticated;
