ALTER TABLE public.tracks ADD COLUMN IF NOT EXISTS audio_path text;

-- Allow authenticated users to download audio files from the private audio bucket
CREATE POLICY "Allow authenticated users to select audio files"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'audio');

-- Allow authenticated users to upload audio files to the private audio bucket
CREATE POLICY "Allow authenticated users to insert audio files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'audio');
