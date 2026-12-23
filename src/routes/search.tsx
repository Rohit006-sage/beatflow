import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { listEditorialPlaylists, searchCatalog } from "@/lib/catalog.functions";
import { SectionHeader } from "@/components/SectionHeader";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "SOUNDRAGE — Search" },
      {
        name: "description",
        content: "Search SOUNDRAGE for tracks, albums, artists and playlists.",
      },
      { property: "og:title", content: "SOUNDRAGE — Search" },
      {
        property: "og:description",
        content: "Search SOUNDRAGE for tracks, albums, artists and playlists.",
      },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 250);
    return () => clearTimeout(t);
  }, [q]);

  const { data, isFetching } = useQuery({
    queryKey: ["search", debounced],
    queryFn: () => searchCatalog({ data: { q: debounced } }),
    enabled: debounced.length > 0,
  });
  const playlistsQuery = useQuery({
    queryKey: ["editorial-playlists"],
    queryFn: () => listEditorialPlaylists(),
  });

  const artists = data?.filter((h) => h.kind === "artist") ?? [];
  const albums = data?.filter((h) => h.kind === "album") ?? [];
  const tracks = data?.filter((h) => h.kind === "track") ?? [];
  const playlists =
    playlistsQuery.data?.filter((playlist) =>
      `${playlist.title} ${playlist.description ?? ""}`
        .toLowerCase()
        .includes(debounced.toLowerCase()),
    ) ?? [];

  return (
    <div className="px-8 py-10">
      <header className="mb-8 max-w-3xl">
        <div className="font-mono text-[11px] uppercase tracking-widest text-primary mb-2">
          // scan the catalog
        </div>
        <h1 className="text-display-section mb-4">SEARCH</h1>
        <div className="relative">
          <SearchIcon
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder='Try "void", "neon", "rage"...'
            aria-label="Search catalog"
            className="w-full bg-surface border border-border focus:border-primary focus:outline-none rounded-sm pl-12 pr-4 py-3.5 text-base placeholder:text-muted-foreground"
          />
        </div>
      </header>

      {!debounced && (
        <p className="text-muted-foreground text-sm">Type to search artists, albums, and tracks.</p>
      )}
      {debounced && (isFetching || playlistsQuery.isFetching) && (
        <p role="status" className="text-muted-foreground text-sm">
          Scanning…
        </p>
      )}
      {debounced &&
        !isFetching &&
        !playlistsQuery.isFetching &&
        data?.length === 0 &&
        playlists.length === 0 && (
          <p role="status" className="text-muted-foreground">
            No matches. The signal is silent.
          </p>
        )}

      <div className="space-y-10">
        {artists.length > 0 && (
          <section>
            <SectionHeader title="Artists" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {artists.map((a) => (
                <Link
                  key={a.id}
                  to="/artist/$id"
                  params={{ id: a.id }}
                  className="bg-surface hover:bg-elevated p-4 rounded-md text-center"
                >
                  {a.cover_url && (
                    <img
                      src={a.cover_url}
                      className="w-full aspect-square object-cover rounded-full mb-3 border-2 border-overlay"
                      alt=""
                    />
                  )}
                  <div className="font-semibold truncate">{a.title}</div>
                  <div className="text-xs text-muted-foreground truncate uppercase tracking-wide">
                    {a.subtitle}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
        {albums.length > 0 && (
          <section>
            <SectionHeader title="Albums" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {albums.map((a) => (
                <Link
                  key={a.id}
                  to="/album/$id"
                  params={{ id: a.id }}
                  className="bg-surface hover:bg-elevated p-4 rounded-md"
                >
                  {a.cover_url && (
                    <img
                      src={a.cover_url}
                      className="w-full aspect-square object-cover rounded-sm mb-3"
                      alt=""
                    />
                  )}
                  <div className="font-semibold truncate">{a.title}</div>
                  <div className="text-xs text-muted-foreground truncate uppercase tracking-wide">
                    {a.subtitle}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
        {tracks.length > 0 && (
          <section>
            <SectionHeader title="Tracks" />
            <div className="bg-surface rounded-md py-2">
              {tracks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-elevated rounded-md"
                >
                  {t.cover_url && (
                    <img src={t.cover_url} alt="" className="w-10 h-10 rounded-sm object-cover" />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{t.title}</div>
                    <div className="text-xs text-muted-foreground truncate uppercase tracking-wide">
                      {t.subtitle}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        {playlists.length > 0 && (
          <section>
            <SectionHeader title="Playlists" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {playlists.map((playlist) => (
                <Link
                  key={playlist.id}
                  to="/playlist/$id"
                  params={{ id: playlist.id }}
                  className="bg-surface hover:bg-elevated p-4 rounded-md"
                >
                  {playlist.cover_url && (
                    <img
                      src={playlist.cover_url}
                      alt=""
                      className="w-full aspect-square object-cover rounded-sm mb-3"
                    />
                  )}
                  <div className="font-semibold truncate">{playlist.title}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {playlist.description}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
