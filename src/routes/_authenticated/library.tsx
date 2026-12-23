import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { listLiked } from "@/lib/likes.functions";
import { listMyPlaylists } from "@/lib/playlists.functions";
import { listRecentlyPlayed } from "@/lib/history.functions";
import { TrackRow } from "@/components/TrackRow";
import { SectionHeader } from "@/components/SectionHeader";
import { PlaylistCardX } from "@/components/AlbumCard";

export const Route = createFileRoute("/_authenticated/library")({
  head: () => ({
    meta: [
      { title: "SOUNDRAGE — Library" },
      { name: "description", content: "Your liked tracks and your playlists on SOUNDRAGE." },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData({ queryKey: ["liked"], queryFn: () => listLiked() }),
      context.queryClient.ensureQueryData({
        queryKey: ["my-playlists"],
        queryFn: () => listMyPlaylists(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["recently-played"],
        queryFn: () => listRecentlyPlayed(),
      }),
    ]);
  },
  component: Library,
  errorComponent: ({ error }: { error: unknown }) => (
    <div className="p-10 text-muted-foreground">
      Couldn't load library: {error instanceof Error ? error.message : String(error)}
    </div>
  ),
});

function Library() {
  const { data: liked } = useSuspenseQuery({ queryKey: ["liked"], queryFn: () => listLiked() });
  const { data: playlists } = useSuspenseQuery({
    queryKey: ["my-playlists"],
    queryFn: () => listMyPlaylists(),
  });
  const { data: recent } = useSuspenseQuery({
    queryKey: ["recently-played"],
    queryFn: () => listRecentlyPlayed(),
  });

  return (
    <div className="px-8 py-10 space-y-12">
      <header className="flex items-end gap-6">
        <div className="w-48 h-48 bg-gradient-to-br from-primary via-primary-dim to-background rounded-md grid place-items-center shadow-red-strong">
          <Heart size={64} fill="currentColor" className="text-primary-foreground" />
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-primary mb-2">
            // your library
          </div>
          <h1 className="text-display-hero leading-none">
            LIKED
            <br />
            TRACKS
          </h1>
          <div className="mt-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
            {liked.tracks.length} TRACK{liked.tracks.length === 1 ? "" : "S"}
          </div>
        </div>
      </header>

      <section>
        <SectionHeader title="Liked Tracks" />
        {liked.tracks.length === 0 ? (
          <div className="bg-surface rounded-md p-12 text-center">
            <div className="font-mono text-[11px] uppercase tracking-widest text-primary mb-2">
              // empty queue
            </div>
            <p className="text-muted-foreground mb-6">
              Hit the heart on any track to start your library.
            </p>
            <Link
              to="/browse"
              className="inline-flex items-center bg-primary hover:bg-primary-glow text-primary-foreground px-5 py-2.5 rounded-sm font-semibold uppercase tracking-widest text-sm shadow-red"
            >
              Browse the catalog
            </Link>
          </div>
        ) : (
          <div className="bg-surface rounded-md py-2">
            {liked.tracks.map((t, i) => (
              <TrackRow key={t.id} track={t} index={i} context={liked.tracks} />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeader title="Recently Played" />
        {recent.length === 0 ? (
          <p className="text-muted-foreground">Play a track to build your recent history.</p>
        ) : (
          <div className="bg-surface rounded-md py-2">
            {recent.map((track, index) => (
              <TrackRow key={track.id} track={track} index={index} context={recent} />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeader title="Your Playlists" />
        {playlists.length === 0 ? (
          <p className="text-muted-foreground">No playlists yet. Create one from the sidebar.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {playlists.map((p) => (
              <PlaylistCardX key={p.id} playlist={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
