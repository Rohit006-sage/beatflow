DROP POLICY IF EXISTS "Public read avatars" ON storage.objects;
DROP POLICY IF EXISTS "Public read covers" ON storage.objects;
CREATE POLICY "Auth read avatars" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'avatars');
CREATE POLICY "Auth read covers" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'covers');