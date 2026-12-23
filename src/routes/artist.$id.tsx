import { createFileRoute, Link } from "@tanstack/react-router";
import { Play, BadgeCheck } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getArtist } from "@/lib/catalog.functions";
import { TrackRow } from "@/components/TrackRow";
import { AlbumCardX } from "@/components/AlbumCard";
import { SectionHeader } from "@/components/SectionHeader";
import { usePlayer } from "@/lib/player";

export const Route = createFileRoute("/artist/$id")({
  head: (ctx) => {
    const a = (
      ctx.loaderData as
        | { artist: { name: string; bio: string | null; banner_url: string | null } | null }
        | undefined
    )?.artist;
    const title = a ? `${a.name} — SOUNDRAGE` : "Artist — SOUNDRAGE";
    const desc = a?.bio ?? "Artist profile on SOUNDRAGE.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        ...(a?.banner_url ? [{ property: "og:image", content: a.banner_url }] : []),
      ],
    };
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData({
      queryKey: ["artist", params.id],
      queryFn: () => getArtist({ data: { id: params.id } }),
    }),
  component: ArtistPage,
  errorComponent: ({ error }: { error: unknown }) => (
    <div className="p-10 text-muted-foreground">
      {error instanceof Error ? error.message : String(error)}
    </div>
  ),
  notFoundComponent: () => <div className="p-10">Artist not found.</div>,
});

function ArtistPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery({
    queryKey: ["artist", id],
    queryFn: () => getArtist({ data: { id } }),
  });
  const { playQueue } = usePlayer();
  const artist = data.artist;

  if (!artist) return <div className="p-10 text-muted-foreground">Artist not found.</div>;

  const top = [...data.tracks]
    .sort((a, b) => parseFloat(b.plays ?? "0") - parseFloat(a.plays ?? "0"))
    .slice(0, 5);

  return (
    <div>
      <section className="relative h-[360px]">
        {artist.banner_url && (
          <img
            src={artist.banner_url}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="flex items-end gap-2 text-primary mb-2">
            <BadgeCheck size={16} fill="currentColor" className="text-primary-foreground" />
            <span className="font-mono text-[11px] uppercase tracking-widest">
              // verified artist
            </span>
          </div>
          <h1 className="text-display-hero leading-[0.85]">{artist.name}</h1>
          <div className="mt-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
            {artist.monthly_listeners} monthly listeners · {artist.genres.join(" / ")}
          </div>
        </div>
        <div className="absolute -bottom-3 left-0 right-0 h-6 bg-primary diagonal-slash opacity-90" />
      </section>

      <div className="px-8 py-10 space-y-12">
        <div className="flex items-center gap-3">
          <button
            onClick={() => playQueue(data.tracks)}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-glow text-primary-foreground px-6 py-3 rounded-sm font-semibold uppercase tracking-widest text-sm shadow-red transition"
          >
            <Play size={16} fill="currentColor" />
            Play
          </button>
        </div>

        <section>
          <SectionHeader kicker="most rage" title="Top Tracks" />
          <div className="bg-surface rounded-md py-2">
            {top.map((t, i) => (
              <TrackRow key={t.id} track={t} index={i} context={top} />
            ))}
          </div>
        </section>

        {data.albums.length > 0 && (
          <section>
            <SectionHeader title="Discography" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {data.albums.map((a) => (
                <AlbumCardX key={a.id} album={a} />
              ))}
            </div>
          </section>
        )}

        <section className="grid md:grid-cols-[1fr_280px] gap-8">
          <div>
            <SectionHeader kicker="from the artist" title="About" />
            <p className="text-muted-foreground leading-relaxed">{artist.bio}</p>
          </div>
          <aside className="bg-surface rounded-md p-5">
            <div className="font-mono text-[11px] uppercase tracking-widest text-primary mb-3">
              // stats
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Monthly</dt>
                <dd>{artist.monthly_listeners}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Albums</dt>
                <dd>{data.albums.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tracks</dt>
                <dd>{data.tracks.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Genre</dt>
                <dd className="uppercase">{artist.genres[0]}</dd>
              </div>
            </dl>
          </aside>
        </section>

        <Link
          to="/browse"
          className="inline-block font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary"
        >
          ← Back to browse
        </Link>
      </div>
    </div>
  );
}
