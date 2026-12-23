DROP POLICY IF EXISTS "Allow authenticated users to insert audio files" ON storage.objects;

CREATE POLICY "Allow authenticated users to upload audio files to their own folder"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'audio'
  AND split_part(name, '/', 1) = auth.uid()::text
);
