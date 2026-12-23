-- Beatflow demo catalog and storage buckets

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES
  (
    'audio',
    'audio',
    false,
    52428800,
    ARRAY['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/flac', 'audio/x-flac']
  ),
  ('covers', 'covers', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE
SET
  name = EXCLUDED.name,
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

INSERT INTO public.artists (id, name, bio, monthly_listeners, cover_url, banner_url, genres)
VALUES
  ('a1', 'VOID HOWLER', 'Industrial post-metal from Berlin. Raw, distorted, unrelenting.', '4.2M',
   'https://picsum.photos/seed/void-howler/600/600',
   'https://picsum.photos/seed/void-howler-banner/1600/600',
   ARRAY['Industrial', 'Noise']),
  ('a2', 'CRIMSON KILN', 'Stoner blues quartet forged in a Detroit warehouse.', '2.8M',
   'https://picsum.photos/seed/crimson-kiln/600/600',
   'https://picsum.photos/seed/crimson-kiln-banner/1600/600',
   ARRAY['Stoner Rock', 'Blues']),
  ('a3', 'STATIC SAINT', 'Lo-fi shoegaze nostalgia, cassette-warm and bruised.', '1.1M',
   'https://picsum.photos/seed/static-saint/600/600',
   'https://picsum.photos/seed/static-saint-banner/1600/600',
   ARRAY['Shoegaze', 'Dream Pop']),
  ('a4', 'NIGHTSHADE 9', 'Synthwave doom prophets. Neon. Smoke. Steel.', '6.7M',
   'https://picsum.photos/seed/nightshade-9/600/600',
   'https://picsum.photos/seed/nightshade-9-banner/1600/600',
   ARRAY['Synthwave', 'Darkwave']),
  ('a5', 'ASH PARADE', 'Punk choir from a forgotten city block.', '3.4M',
   'https://picsum.photos/seed/ash-parade/600/600',
   'https://picsum.photos/seed/ash-parade-banner/1600/600',
   ARRAY['Punk', 'Hardcore']),
  ('a6', 'OXBLOOD QUEEN', 'Trip-hop torch singer with a velvet bite.', '9.1M',
   'https://picsum.photos/seed/oxblood-queen/600/600',
   'https://picsum.photos/seed/oxblood-queen-banner/1600/600',
   ARRAY['Trip-Hop', 'Soul'])
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bio = EXCLUDED.bio,
  monthly_listeners = EXCLUDED.monthly_listeners,
  cover_url = EXCLUDED.cover_url,
  banner_url = EXCLUDED.banner_url,
  genres = EXCLUDED.genres;

INSERT INTO public.albums (id, artist_id, title, year, cover_url)
VALUES
  ('al1', 'a1', 'BLOODLINE', 2024, 'https://picsum.photos/seed/bloodline/600/600'),
  ('al2', 'a2', 'FURNACE RITES', 2023, 'https://picsum.photos/seed/furnace-rites/600/600'),
  ('al3', 'a3', 'CASSETTE SAINTS', 2025, 'https://picsum.photos/seed/cassette-saints/600/600'),
  ('al4', 'a4', 'NEON GRAVE', 2024, 'https://picsum.photos/seed/neon-grave/600/600'),
  ('al5', 'a5', 'CHOIR OF ASHES', 2022, 'https://picsum.photos/seed/choir-of-ashes/600/600'),
  ('al6', 'a6', 'VELVET KNIFE', 2025, 'https://picsum.photos/seed/velvet-knife/600/600')
ON CONFLICT (id) DO UPDATE SET
  artist_id = EXCLUDED.artist_id,
  title = EXCLUDED.title,
  year = EXCLUDED.year,
  cover_url = EXCLUDED.cover_url;

INSERT INTO public.tracks
  (id, album_id, artist_id, title, duration_ms, explicit, plays, position)
VALUES
  ('t1', 'al1', 'a1', 'Bloodline Sermon', 218000, true, '8.1M', 1),
  ('t2', 'al1', 'a1', 'Iron Lung', 264000, true, '4.6M', 2),
  ('t3', 'al1', 'a1', 'Howl Beneath Steel', 192000, false, '2.9M', 3),
  ('t4', 'al1', 'a1', 'Black Vein', 305000, true, '3.3M', 4),
  ('t5', 'al2', 'a2', 'Furnace Rite I', 244000, false, '6.7M', 1),
  ('t6', 'al2', 'a2', 'Smoke King', 198000, false, '5.1M', 2),
  ('t7', 'al2', 'a2', 'Detroit Hex', 281000, true, '2.2M', 3),
  ('t8', 'al3', 'a3', 'Cassette Saints', 226000, false, '1.8M', 1),
  ('t9', 'al3', 'a3', 'Tape Hiss Halo', 252000, false, '1.4M', 2),
  ('t10', 'al3', 'a3', 'Lo-Fi Martyr', 211000, false, '950K', 3),
  ('t11', 'al4', 'a4', 'Neon Grave', 314000, true, '11.4M', 1),
  ('t12', 'al4', 'a4', 'Synth Funeral', 287000, true, '7.0M', 2),
  ('t13', 'al4', 'a4', 'Midnight Acid', 268000, false, '5.5M', 3),
  ('t14', 'al5', 'a5', 'Choir of Ashes', 174000, true, '3.8M', 1),
  ('t15', 'al5', 'a5', 'Riot Hymn', 156000, true, '2.7M', 2),
  ('t16', 'al5', 'a5', 'Glass Throat', 188000, false, '1.6M', 3),
  ('t17', 'al6', 'a6', 'Velvet Knife', 232000, true, '14.2M', 1),
  ('t18', 'al6', 'a6', 'Oxblood Lullaby', 296000, false, '9.8M', 2),
  ('t19', 'al6', 'a6', 'Slow Burn Queen', 258000, true, '6.3M', 3)
ON CONFLICT (id) DO UPDATE SET
  album_id = EXCLUDED.album_id,
  artist_id = EXCLUDED.artist_id,
  title = EXCLUDED.title,
  duration_ms = EXCLUDED.duration_ms,
  explicit = EXCLUDED.explicit,
  plays = EXCLUDED.plays,
  position = EXCLUDED.position;

INSERT INTO public.playlists
  (id, title, description, cover_url, curator, is_public, is_editorial)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'RAGE FUEL',
   'High-voltage tracks for breaking concrete.',
   'https://picsum.photos/seed/rage-fuel/600/600',
   'SOUNDRAGE EDITORS', true, true),
  ('22222222-2222-2222-2222-222222222222', 'MIDNIGHT BLOODLETTING',
   'Slow, dark, dangerous. After 1 AM only.',
   'https://picsum.photos/seed/midnight-bloodletting/600/600',
   'OXBLOOD QUEEN', true, true),
  ('33333333-3333-3333-3333-333333333333', 'INDUSTRIAL CATHEDRAL',
   'Sermons in steel and feedback.',
   'https://picsum.photos/seed/industrial-cathedral/600/600',
   'VOID HOWLER', true, true),
  ('44444444-4444-4444-4444-444444444444', 'CASSETTE GHOSTS',
   'Warm tape hiss and broken hearts.',
   'https://picsum.photos/seed/cassette-ghosts/600/600',
   'STATIC SAINT', true, true),
  ('55555555-5555-5555-5555-555555555555', 'PUNK COMMUNION',
   'Three chords and a clenched fist.',
   'https://picsum.photos/seed/punk-communion/600/600',
   'ASH PARADE', true, true),
  ('66666666-6666-6666-6666-666666666666', 'NEON FUNERAL',
   'Synthwave for the long drive home.',
   'https://picsum.photos/seed/neon-funeral/600/600',
   'NIGHTSHADE 9', true, true)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  cover_url = EXCLUDED.cover_url,
  curator = EXCLUDED.curator,
  is_public = EXCLUDED.is_public,
  is_editorial = EXCLUDED.is_editorial;

INSERT INTO public.playlist_tracks (playlist_id, track_id, position)
VALUES
  ('11111111-1111-1111-1111-111111111111', 't1', 1),
  ('11111111-1111-1111-1111-111111111111', 't11', 2),
  ('11111111-1111-1111-1111-111111111111', 't15', 3),
  ('11111111-1111-1111-1111-111111111111', 't2', 4),
  ('11111111-1111-1111-1111-111111111111', 't7', 5),
  ('11111111-1111-1111-1111-111111111111', 't12', 6),
  ('11111111-1111-1111-1111-111111111111', 't4', 7),
  ('22222222-2222-2222-2222-222222222222', 't17', 1),
  ('22222222-2222-2222-2222-222222222222', 't13', 2),
  ('22222222-2222-2222-2222-222222222222', 't9', 3),
  ('22222222-2222-2222-2222-222222222222', 't18', 4),
  ('22222222-2222-2222-2222-222222222222', 't6', 5),
  ('22222222-2222-2222-2222-222222222222', 't14', 6),
  ('33333333-3333-3333-3333-333333333333', 't1', 1),
  ('33333333-3333-3333-3333-333333333333', 't3', 2),
  ('33333333-3333-3333-3333-333333333333', 't11', 3),
  ('33333333-3333-3333-3333-333333333333', 't5', 4),
  ('33333333-3333-3333-3333-333333333333', 't12', 5),
  ('33333333-3333-3333-3333-333333333333', 't16', 6),
  ('44444444-4444-4444-4444-444444444444', 't8', 1),
  ('44444444-4444-4444-4444-444444444444', 't9', 2),
  ('44444444-4444-4444-4444-444444444444', 't10', 3),
  ('44444444-4444-4444-4444-444444444444', 't14', 4),
  ('44444444-4444-4444-4444-444444444444', 't19', 5),
  ('55555555-5555-5555-5555-555555555555', 't14', 1),
  ('55555555-5555-5555-5555-555555555555', 't15', 2),
  ('55555555-5555-5555-5555-555555555555', 't16', 3),
  ('55555555-5555-5555-5555-555555555555', 't3', 4),
  ('55555555-5555-5555-5555-555555555555', 't6', 5),
  ('66666666-6666-6666-6666-666666666666', 't11', 1),
  ('66666666-6666-6666-6666-666666666666', 't12', 2),
  ('66666666-6666-6666-6666-666666666666', 't13', 3),
  ('66666666-6666-6666-6666-666666666666', 't17', 4),
  ('66666666-6666-6666-6666-666666666666', 't19', 5),
  ('66666666-6666-6666-6666-666666666666', 't9', 6)
ON CONFLICT (playlist_id, track_id) DO UPDATE
SET position = EXCLUDED.position;
