import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { listArtists, listAlbums, listEditorialPlaylists } from "@/lib/catalog.functions";
import { AlbumCardX, PlaylistCardX } from "@/components/AlbumCard";
import { SectionHeader } from "@/components/SectionHeader";
import { PageLoading } from "@/components/PageLoading";

const GENRE_COLORS = [
  "from-primary to-primary-dim",
  "from-primary-glow to-primary",
  "from-primary-dim to-background",
  "from-primary to-overlay",
  "from-elevated to-primary-dim",
  "from-background to-primary",
  "from-primary to-primary-glow",
  "from-overlay to-primary-dim",
];

export const Route = createFileRoute("/browse")({
  head: () => ({
    meta: [
      { title: "SOUNDRAGE — Browse" },
      {
        name: "description",
        content: "Browse genres, playlists, albums and artists across SOUNDRAGE.",
      },
      { property: "og:title", content: "SOUNDRAGE — Browse" },
      {
        property: "og:description",
        content: "Browse genres, playlists, albums and artists across SOUNDRAGE.",
      },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData({ queryKey: ["artists"], queryFn: () => listArtists() }),
      context.queryClient.ensureQueryData({ queryKey: ["albums"], queryFn: () => listAlbums() }),
      context.queryClient.ensureQueryData({
        queryKey: ["editorial-playlists"],
        queryFn: () => listEditorialPlaylists(),
      }),
    ]);
  },
  component: Browse,
  pendingComponent: PageLoading,
  errorComponent: ({ error }: { error: unknown }) => (
    <div className="p-10 text-muted-foreground">
      {error instanceof Error ? error.message : String(error)}
    </div>
  ),
  notFoundComponent: () => <div className="p-10">Not found.</div>,
});

function Browse() {
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const { data: artists } = useSuspenseQuery({
    queryKey: ["artists"],
    queryFn: () => listArtists(),
  });
  const { data: albums } = useSuspenseQuery({ queryKey: ["albums"], queryFn: () => listAlbums() });
  const { data: playlists } = useSuspenseQuery({
    queryKey: ["editorial-playlists"],
    queryFn: () => listEditorialPlaylists(),
  });
  const genres = Array.from(new Set(artists.flatMap((artist) => artist.genres))).sort();
  const filteredArtists = selectedGenre
    ? artists.filter((artist) => artist.genres.includes(selectedGenre))
    : artists;

  return (
    <div className="px-8 py-10 space-y-12">
      <header>
        <div className="font-mono text-[11px] uppercase tracking-widest text-primary mb-2">
          // browse the catalog
        </div>
        <h1 className="text-display-section">EVERYTHING LOUD.</h1>
      </header>

      <section>
        <SectionHeader kicker="by mood & noise" title="Genres" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setSelectedGenre(null)}
            aria-pressed={selectedGenre === null}
            className={`relative aspect-[5/3] rounded-md overflow-hidden bg-gradient-to-br ${GENRE_COLORS[0]} p-4 flex items-end hover:scale-[1.02] transition-transform ${
              selectedGenre === null ? "ring-2 ring-primary" : ""
            }`}
          >
            <span className="absolute inset-0 bg-grain opacity-40" />
            <span className="relative text-display-section text-foreground">ALL</span>
          </button>
          {genres.map((genre, index) => (
            <button
              type="button"
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              aria-pressed={selectedGenre === genre}
              className={`relative aspect-[5/3] rounded-md overflow-hidden bg-gradient-to-br ${GENRE_COLORS[index % GENRE_COLORS.length]} p-4 flex items-end hover:scale-[1.02] transition-transform ${
                selectedGenre === genre ? "ring-2 ring-primary" : ""
              }`}
            >
              <span className="absolute inset-0 bg-grain opacity-40" />
              <span className="relative text-display-section text-foreground">{genre}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader kicker="all editor picks" title="Playlists" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {playlists.map((p) => (
            <PlaylistCardX key={p.id} playlist={p} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader kicker="entire catalog" title="Albums" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {albums.map((a) => (
            <AlbumCardX key={a.id} album={a} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader kicker="the loudest" title="Artists" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {filteredArtists.map((a) => (
            <Link
              key={a.id}
              to="/artist/$id"
              params={{ id: a.id }}
              className="group bg-surface hover:bg-elevated p-4 rounded-md text-center"
            >
              {a.cover_url && (
                <img
                  src={a.cover_url}
                  alt=""
                  className="w-full aspect-square object-cover rounded-full mb-3 border-2 border-overlay group-hover:border-primary"
                />
              )}
              <div className="font-semibold truncate">{a.name}</div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                {a.monthly_listeners} monthly
              </div>
            </Link>
          ))}
          {filteredArtists.length === 0 && (
            <p className="col-span-full text-muted-foreground">No artists match this genre.</p>
          )}
        </div>
      </section>
      <div className="h-8" />
    </div>
  );
}
