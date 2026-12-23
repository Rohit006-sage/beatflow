import { createFileRoute, Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getAlbum } from "@/lib/catalog.functions";
import { TrackRow } from "@/components/TrackRow";
import { SectionHeader } from "@/components/SectionHeader";
import { usePlayer } from "@/lib/player";
import { PageLoading } from "@/components/PageLoading";

export const Route = createFileRoute("/album/$id")({
  head: (ctx) => {
    const album = (
      ctx.loaderData as { album: { title: string; cover_url: string | null } | null } | undefined
    )?.album;
    const title = album ? `${album.title} — SOUNDRAGE Album` : "Album — SOUNDRAGE";
    return {
      meta: [
        { title },
        {
          name: "description",
          content: album ? `${album.title} on SOUNDRAGE.` : "Album on SOUNDRAGE.",
        },
        { property: "og:title", content: title },
        ...(album?.cover_url ? [{ property: "og:image", content: album.cover_url }] : []),
      ],
    };
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData({
      queryKey: ["album", params.id],
      queryFn: () => getAlbum({ data: { id: params.id } }),
    }),
  component: AlbumPage,
  pendingComponent: PageLoading,
  errorComponent: ({ error }: { error: unknown }) => (
    <div className="p-10 text-muted-foreground">
      {error instanceof Error ? error.message : String(error)}
    </div>
  ),
});

function AlbumPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery({
    queryKey: ["album", id],
    queryFn: () => getAlbum({ data: { id } }),
  });
  const { playQueue } = usePlayer();

  if (!data.album) {
    return <div className="p-10 text-muted-foreground">Album not found.</div>;
  }

  return (
    <div>
      <section className="relative px-8 pt-10 pb-8 border-b border-border bg-grain">
        <div className="relative flex flex-col md:flex-row items-end gap-6">
          {data.album.cover_url && (
            <img
              src={data.album.cover_url}
              alt=""
              className="w-56 h-56 object-cover shadow-red-strong rounded-sm"
            />
          )}
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-primary mb-2">
              // album
            </div>
            <h1 className="text-display-hero leading-[0.85]">{data.album.title}</h1>
            {data.artist && (
              <Link
                to="/artist/$id"
                params={{ id: data.artist.id }}
                className="inline-block mt-3 text-muted-foreground hover:text-primary"
              >
                {data.artist.name}
              </Link>
            )}
            <div className="mt-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {data.album.year ?? "Year unavailable"} · {data.tracks.length} tracks
            </div>
          </div>
        </div>
        <button
          onClick={() => playQueue(data.tracks)}
          disabled={!data.tracks.length}
          className="mt-6 inline-flex items-center gap-2 bg-primary hover:bg-primary-glow text-primary-foreground px-6 py-3 rounded-sm font-semibold uppercase tracking-widest text-sm shadow-red disabled:opacity-40"
        >
          <Play size={16} fill="currentColor" />
          Play Album
        </button>
      </section>

      <section className="px-8 py-8">
        <SectionHeader kicker="album tracks" title="Tracks" />
        {data.tracks.length === 0 ? (
          <p className="text-muted-foreground">No tracks are listed for this album.</p>
        ) : (
          <div className="bg-surface rounded-md py-2">
            {data.tracks.map((track, index) => (
              <TrackRow key={track.id} track={track} index={index} context={data.tracks} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
