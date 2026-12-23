export type Track = {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId: string;
  albumTitle: string;
  durationMs: number;
  explicit?: boolean;
  cover: string;
  plays: string;
};

export type Album = {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  year: number;
  cover: string;
  tracks: number;
};

export type Artist = {
  id: string;
  name: string;
  monthlyListeners: string;
  cover: string;
  banner: string;
  bio: string;
  genres: string[];
};

export type Playlist = {
  id: string;
  title: string;
  description: string;
  cover: string;
  trackIds: string[];
  curator: string;
};

const cov = (seed: string) => `https://picsum.photos/seed/${seed}/600/600`;
const ban = (seed: string) => `https://picsum.photos/seed/${seed}-banner/1600/600`;

export const artists: Artist[] = [
  {
    id: "a1",
    name: "VOID HOWLER",
    monthlyListeners: "4.2M",
    cover: cov("void-howler"),
    banner: ban("void-howler"),
    bio: "Industrial post-metal from Berlin. Raw, distorted, unrelenting.",
    genres: ["Industrial", "Noise"],
  },
  {
    id: "a2",
    name: "CRIMSON KILN",
    monthlyListeners: "2.8M",
    cover: cov("crimson-kiln"),
    banner: ban("crimson-kiln"),
    bio: "Stoner blues quartet forged in a Detroit warehouse.",
    genres: ["Stoner Rock", "Blues"],
  },
  {
    id: "a3",
    name: "STATIC SAINT",
    monthlyListeners: "1.1M",
    cover: cov("static-saint"),
    banner: ban("static-saint"),
    bio: "Lo-fi shoegaze nostalgia, cassette-warm and bruised.",
    genres: ["Shoegaze", "Dream Pop"],
  },
  {
    id: "a4",
    name: "NIGHTSHADE 9",
    monthlyListeners: "6.7M",
    cover: cov("nightshade-9"),
    banner: ban("nightshade-9"),
    bio: "Synthwave doom prophets. Neon. Smoke. Steel.",
    genres: ["Synthwave", "Darkwave"],
  },
  {
    id: "a5",
    name: "ASH PARADE",
    monthlyListeners: "3.4M",
    cover: cov("ash-parade"),
    banner: ban("ash-parade"),
    bio: "Punk choir from a forgotten city block.",
    genres: ["Punk", "Hardcore"],
  },
  {
    id: "a6",
    name: "OXBLOOD QUEEN",
    monthlyListeners: "9.1M",
    cover: cov("oxblood-queen"),
    banner: ban("oxblood-queen"),
    bio: "Trip-hop torch singer with a velvet bite.",
    genres: ["Trip-Hop", "Soul"],
  },
];

export const albums: Album[] = [
  {
    id: "al1",
    title: "BLOODLINE",
    artistId: "a1",
    artistName: "VOID HOWLER",
    year: 2024,
    cover: cov("bloodline"),
    tracks: 9,
  },
  {
    id: "al2",
    title: "FURNACE RITES",
    artistId: "a2",
    artistName: "CRIMSON KILN",
    year: 2023,
    cover: cov("furnace-rites"),
    tracks: 10,
  },
  {
    id: "al3",
    title: "CASSETTE SAINTS",
    artistId: "a3",
    artistName: "STATIC SAINT",
    year: 2025,
    cover: cov("cassette-saints"),
    tracks: 8,
  },
  {
    id: "al4",
    title: "NEON GRAVE",
    artistId: "a4",
    artistName: "NIGHTSHADE 9",
    year: 2024,
    cover: cov("neon-grave"),
    tracks: 11,
  },
  {
    id: "al5",
    title: "CHOIR OF ASHES",
    artistId: "a5",
    artistName: "ASH PARADE",
    year: 2022,
    cover: cov("choir-of-ashes"),
    tracks: 12,
  },
  {
    id: "al6",
    title: "VELVET KNIFE",
    artistId: "a6",
    artistName: "OXBLOOD QUEEN",
    year: 2025,
    cover: cov("velvet-knife"),
    tracks: 10,
  },
];

const mk = (
  id: string,
  title: string,
  ai: number,
  alIdx: number,
  ms: number,
  explicit = false,
  plays = "1.2M",
): Track => {
  const ar = artists[ai];
  const al = albums[alIdx];
  return {
    id,
    title,
    artistId: ar.id,
    artistName: ar.name,
    albumId: al.id,
    albumTitle: al.title,
    durationMs: ms,
    explicit,
    cover: al.cover,
    plays,
  };
};

export const tracks: Track[] = [
  mk("t1", "Bloodline Sermon", 0, 0, 218000, true, "8.1M"),
  mk("t2", "Iron Lung", 0, 0, 264000, true, "4.6M"),
  mk("t3", "Howl Beneath Steel", 0, 0, 192000, false, "2.9M"),
  mk("t4", "Black Vein", 0, 0, 305000, true, "3.3M"),
  mk("t5", "Furnace Rite I", 1, 1, 244000, false, "6.7M"),
  mk("t6", "Smoke King", 1, 1, 198000, false, "5.1M"),
  mk("t7", "Detroit Hex", 1, 1, 281000, true, "2.2M"),
  mk("t8", "Cassette Saints", 2, 2, 226000, false, "1.8M"),
  mk("t9", "Tape Hiss Halo", 2, 2, 252000, false, "1.4M"),
  mk("t10", "Lo-Fi Martyr", 2, 2, 211000, false, "950K"),
  mk("t11", "Neon Grave", 3, 3, 314000, true, "11.4M"),
  mk("t12", "Synth Funeral", 3, 3, 287000, true, "7.0M"),
  mk("t13", "Midnight Acid", 3, 3, 268000, false, "5.5M"),
  mk("t14", "Choir of Ashes", 4, 4, 174000, true, "3.8M"),
  mk("t15", "Riot Hymn", 4, 4, 156000, true, "2.7M"),
  mk("t16", "Glass Throat", 4, 4, 188000, false, "1.6M"),
  mk("t17", "Velvet Knife", 5, 5, 232000, true, "14.2M"),
  mk("t18", "Oxblood Lullaby", 5, 5, 296000, false, "9.8M"),
  mk("t19", "Slow Burn Queen", 5, 5, 258000, true, "6.3M"),
];

export const playlists: Playlist[] = [
  {
    id: "p1",
    title: "RAGE FUEL",
    description: "High-voltage tracks for breaking concrete.",
    cover: cov("rage-fuel"),
    curator: "SOUNDRAGE EDITORS",
    trackIds: ["t1", "t11", "t15", "t2", "t7", "t12", "t4"],
  },
  {
    id: "p2",
    title: "MIDNIGHT BLOODLETTING",
    description: "Slow, dark, dangerous. After 1 AM only.",
    cover: cov("midnight-bloodletting"),
    curator: "OXBLOOD QUEEN",
    trackIds: ["t17", "t13", "t9", "t18", "t6", "t14"],
  },
  {
    id: "p3",
    title: "INDUSTRIAL CATHEDRAL",
    description: "Sermons in steel and feedback.",
    cover: cov("industrial-cathedral"),
    curator: "VOID HOWLER",
    trackIds: ["t1", "t3", "t11", "t5", "t12", "t16"],
  },
  {
    id: "p4",
    title: "CASSETTE GHOSTS",
    description: "Warm tape hiss and broken hearts.",
    cover: cov("cassette-ghosts"),
    curator: "STATIC SAINT",
    trackIds: ["t8", "t9", "t10", "t14", "t19"],
  },
  {
    id: "p5",
    title: "PUNK COMMUNION",
    description: "Three chords and a clenched fist.",
    cover: cov("punk-communion"),
    curator: "ASH PARADE",
    trackIds: ["t14", "t15", "t16", "t3", "t6"],
  },
  {
    id: "p6",
    title: "NEON FUNERAL",
    description: "Synthwave for the long drive home.",
    cover: cov("neon-funeral"),
    curator: "NIGHTSHADE 9",
    trackIds: ["t11", "t12", "t13", "t17", "t19", "t9"],
  },
];

export const getTrack = (id: string) => tracks.find((t) => t.id === id);
export const getArtist = (id: string) => artists.find((a) => a.id === id);
export const getAlbum = (id: string) => albums.find((a) => a.id === id);
export const getPlaylist = (id: string) => playlists.find((p) => p.id === id);
export const getArtistTracks = (id: string) => tracks.filter((t) => t.artistId === id);

export const formatDuration = (ms: number) => {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
};
