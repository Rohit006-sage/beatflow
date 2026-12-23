import { createFileRoute, Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import {
  listArtists,
  listAlbums,
  listEditorialPlaylists,
  listRecentlyAddedTracks,
  getPlaylist,
} from "@/lib/catalog.functions";
import { listPopularTracks, listRecommendedTracks } from "@/lib/history.functions";
import { usePlayer } from "@/lib/player";
import { AlbumCardX, PlaylistCardX } from "@/components/AlbumCard";
import { SectionHeader } from "@/components/SectionHeader";
import { TrackRow } from "@/components/TrackRow";
import { useAuth } from "@/lib/auth-context";
import { PageLoading } from "@/components/PageLoading";

const HERO_ID = "11111111-1111-1111-1111-111111111111";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SOUNDRAGE — Home" },
      {
        name: "description",
        content: "Fresh drops, raging playlists, and the loudest artists on SOUNDRAGE.",
      },
      { property: "og:title", content: "SOUNDRAGE — Home" },
      {
        property: "og:description",
        content:
          "Industrial brutalism meets vinyl culture. Stream the loudest corners of the spectrum.",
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
      context.queryClient.ensureQueryData({
        queryKey: ["playlist", HERO_ID],
        queryFn: () => getPlaylist({ data: { id: HERO_ID } }),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["recent-tracks"],
        queryFn: () => listRecentlyAddedTracks(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["popular-tracks"],
        queryFn: () => listPopularTracks(),
      }),
    ]);
  },
  component: Home,
  pendingComponent: PageLoading,
  errorComponent: ({ error }: { error: unknown }) => (
    <div className="p-10 text-muted-foreground">
      Couldn't load home: {error instanceof Error ? error.message : String(error)}
    </div>
  ),
  notFoundComponent: () => <div className="p-10">Not found.</div>,
});

function Home() {
  const { user } = useAuth();
  const { playQueue } = usePlayer();
  const { data: artists } = useSuspenseQuery({
    queryKey: ["artists"],
    queryFn: () => listArtists(),
  });
  const { data: albums } = useSuspenseQuery({ queryKey: ["albums"], queryFn: () => listAlbums() });
  const { data: playlists } = useSuspenseQuery({
    queryKey: ["editorial-playlists"],
    queryFn: () => listEditorialPlaylists(),
  });
  const { data: hero } = useSuspenseQuery({
    queryKey: ["playlist", HERO_ID],
    queryFn: () => getPlaylist({ data: { id: HERO_ID } }),
  });
  const { data: recentTracks } = useSuspenseQuery({
    queryKey: ["recent-tracks"],
    queryFn: () => listRecentlyAddedTracks(),
  });
  const { data: popularTracks } = useSuspenseQuery({
    queryKey: ["popular-tracks"],
    queryFn: () => listPopularTracks(),
  });
  const recommendedQuery = useQuery({
    queryKey: ["recommended-tracks"],
    queryFn: () => listRecommendedTracks(),
    enabled: !!user,
  });

  return (
    <div className="relative">
      <section className="relative overflow-hidden bg-grain border-b border-border">
        {hero.playlist?.cover_url && (
          <div className="absolute inset-0 opacity-30">
            <img src={hero.playlist.cover_url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          </div>
        )}
        <div className="relative px-8 pt-16 pb-12 max-w-6xl">
          <div className="font-mono text-[11px] uppercase tracking-widest text-primary mb-3">
            // featured playlist — editor pick
          </div>
          <h1 className="text-display-hero text-foreground">
            BUILT TO
            <br />
            <span className="text-primary">BREAK GLASS.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted-foreground">
            SOUNDRAGE is a sonic riot. Industrial sermons, punk hymns, synthwave funerals — curated
            for the people who can't sit still.
          </p>
          <div className="mt-7 flex items-center gap-3">
            <button
              onClick={() => playQueue(hero.tracks)}
              className="group inline-flex items-center gap-2 bg-primary hover:bg-primary-glow text-primary-foreground px-6 py-3 rounded-sm font-semibold uppercase tracking-widest text-sm shadow-red transition"
            >
              <Play size={16} fill="currentColor" />
              Play {hero.playlist?.title ?? "RAGE FUEL"}
            </button>
            {hero.playlist && (
              <Link
                to="/playlist/$id"
                params={{ id: hero.playlist.id }}
                className="inline-flex items-center gap-2 border border-border bg-surface/60 hover:bg-elevated px-6 py-3 rounded-sm font-semibold uppercase tracking-widest text-sm transition"
              >
                Open Playlist
              </Link>
            )}
          </div>
        </div>
        <div className="absolute -bottom-6 left-0 right-0 h-6 bg-primary diagonal-slash" />
      </section>

      <section className="px-8 py-10">
        <SectionHeader
          kicker="curated by editors"
          title="Riot-Ready Playlists"
          action={
            <Link
              to="/browse"
              className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary"
            >
              See all →
            </Link>
          }
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {playlists.map((p) => (
            <PlaylistCardX key={p.id} playlist={p} />
          ))}
        </div>
      </section>

      <section className="px-8 py-10 border-t border-border">
        <SectionHeader kicker="fresh from the pressing plant" title="New Releases" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {albums.map((a) => (
            <AlbumCardX key={a.id} album={a} />
          ))}
        </div>
      </section>

      {recentTracks.length > 0 && (
        <section className="px-8 py-10 border-t border-border">
          <SectionHeader kicker="just added" title="Recently Added" />
          <div className="bg-surface rounded-md py-2">
            {recentTracks.map((track, trackIndex) => (
              <TrackRow key={track.id} track={track} index={trackIndex} context={recentTracks} />
            ))}
          </div>
        </section>
      )}

      {popularTracks.length > 0 && (
        <section className="px-8 py-10 border-t border-border">
          <SectionHeader kicker="real listening activity" title="Popular Tracks" />
          <div className="bg-surface rounded-md py-2">
            {popularTracks.map((track, trackIndex) => (
              <TrackRow key={track.id} track={track} index={trackIndex} context={popularTracks} />
            ))}
          </div>
        </section>
      )}

      {user && recommendedQuery.data && recommendedQuery.data.length > 0 && (
        <section className="px-8 py-10 border-t border-border">
          <SectionHeader kicker="based on your listening" title="For You" />
          <div className="bg-surface rounded-md py-2">
            {recommendedQuery.data.map((track, trackIndex) => (
              <TrackRow
                key={track.id}
                track={track}
                index={trackIndex}
                context={recommendedQuery.data}
              />
            ))}
          </div>
        </section>
      )}

      <section className="px-8 py-10 border-t border-border">
        <SectionHeader kicker="dangerous voices" title="Artists Burning Up" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {artists.map((a) => (
            <Link
              key={a.id}
              to="/artist/$id"
              params={{ id: a.id }}
              className="group bg-surface hover:bg-elevated p-4 rounded-md text-center transition-colors"
            >
              <div className="relative mx-auto w-full aspect-square mb-3">
                {a.cover_url && (
                  <img
                    src={a.cover_url}
                    alt=""
                    className="w-full h-full object-cover rounded-full border-2 border-overlay group-hover:border-primary group-hover:vinyl-spin transition-colors"
                  />
                )}
                <div className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full" />
              </div>
              <div className="font-semibold truncate">{a.name}</div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground mt-1">
                {a.monthly_listeners} monthly
              </div>
            </Link>
          ))}
        </div>
      </section>
      <div className="h-12" />
    </div>
  );
}
