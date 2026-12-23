import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Play, Shuffle, Trash2, Settings2, X, ArrowUp, ArrowDown } from "lucide-react";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getPlaylist } from "@/lib/catalog.functions";
import {
  updatePlaylist,
  deletePlaylist,
  removeTrackFromPlaylist,
  reorderPlaylistTracks,
} from "@/lib/playlists.functions";
import { TrackRow } from "@/components/TrackRow";
import { usePlayer } from "@/lib/player";
import { formatDuration } from "@/lib/db-types";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

export const Route = createFileRoute("/playlist/$id")({
  head: (ctx) => {
    const p = (
      ctx.loaderData as
        | {
            playlist: {
              title: string;
              description: string | null;
              cover_url: string | null;
            } | null;
          }
        | undefined
    )?.playlist;
    const title = p ? `${p.title} — SOUNDRAGE Playlist` : "Playlist — SOUNDRAGE";
    const desc = p?.description ?? "A SOUNDRAGE playlist.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        ...(p?.cover_url ? [{ property: "og:image", content: p.cover_url }] : []),
      ],
    };
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData({
      queryKey: ["playlist", params.id],
      queryFn: () => getPlaylist({ data: { id: params.id } }),
    }),
  component: PlaylistPage,
  errorComponent: ({ error }: { error: unknown }) => (
    <div className="p-10 text-muted-foreground">
      {error instanceof Error ? error.message : String(error)}
    </div>
  ),
  notFoundComponent: () => <div className="p-10">Playlist not found.</div>,
});

function PlaylistPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery({
    queryKey: ["playlist", id],
    queryFn: () => getPlaylist({ data: { id } }),
  });

  if (!data?.playlist) {
    return <div className="p-10 text-muted-foreground">Playlist not found.</div>;
  }

  return <PlaylistDetail id={id} playlist={data.playlist} tracks={data.tracks} />;
}

function PlaylistDetail({
  id,
  playlist,
  tracks,
}: {
  id: string;
  playlist: NonNullable<Awaited<ReturnType<typeof getPlaylist>>["playlist"]>;
  tracks: Awaited<ReturnType<typeof getPlaylist>>["tracks"];
}) {
  const { playQueue } = usePlayer();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);

  const isOwner = !!user && playlist.owner_id === user.id;
  const totalMs = tracks.reduce((s, t) => s + t.duration_ms, 0);

  const [title, setTitle] = useState(playlist.title);
  const [desc, setDesc] = useState(playlist.description ?? "");
  const [isPublic, setIsPublic] = useState(playlist.is_public);
  const [cover, setCover] = useState(playlist.cover_url ?? "");

  const saveM = useMutation({
    mutationFn: () =>
      updatePlaylist({
        data: {
          id: playlist.id,
          title,
          description: desc,
          is_public: isPublic,
          cover_url: cover || null,
        },
      }),
    onSuccess: () => {
      toast.success("Playlist updated");
      qc.invalidateQueries({ queryKey: ["playlist", id] });
      qc.invalidateQueries({ queryKey: ["my-playlists"] });
      setEditing(false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Save failed"),
  });

  const delM = useMutation({
    mutationFn: () => deletePlaylist({ data: { id: playlist.id } }),
    onSuccess: () => {
      toast.success("Playlist deleted");
      qc.invalidateQueries({ queryKey: ["my-playlists"] });
      navigate({ to: "/library" });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Delete failed"),
  });

  const removeM = useMutation({
    mutationFn: (track_id: string) =>
      removeTrackFromPlaylist({ data: { playlist_id: playlist.id, track_id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["playlist", id] }),
  });

  const reorderM = useMutation({
    mutationFn: (track_ids: string[]) =>
      reorderPlaylistTracks({ data: { playlist_id: playlist.id, track_ids } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["playlist", id] }),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Reorder failed"),
  });

  const moveTrack = (trackIndex: number, direction: -1 | 1) => {
    const targetIndex = trackIndex + direction;
    if (targetIndex < 0 || targetIndex >= tracks.length) return;
    const nextTrackIds = tracks.map((track) => track.id);
    [nextTrackIds[trackIndex], nextTrackIds[targetIndex]] = [
      nextTrackIds[targetIndex],
      nextTrackIds[trackIndex],
    ];
    reorderM.mutate(nextTrackIds);
  };

  return (
    <div>
      <section className="relative px-8 pt-10 pb-8 border-b border-border bg-grain">
        {playlist.cover_url && (
          <div className="absolute inset-0 opacity-25">
            <img src={playlist.cover_url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-transparent" />
          </div>
        )}
        <div className="relative flex flex-col md:flex-row items-end gap-6">
          {playlist.cover_url && (
            <img
              src={playlist.cover_url}
              alt=""
              className="w-56 h-56 object-cover shadow-red-strong rounded-sm"
            />
          )}
          <div className="flex-1">
            <div className="font-mono text-[11px] uppercase tracking-widest text-primary mb-2">
              // {playlist.is_editorial ? "editorial playlist" : "playlist"} · curated by{" "}
              {playlist.curator ?? "—"}
            </div>
            <h1 className="text-display-hero leading-[0.85]">{playlist.title}</h1>
            {playlist.description && (
              <p className="mt-3 max-w-2xl text-muted-foreground">{playlist.description}</p>
            )}
            <div className="mt-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {tracks.length} tracks · {Math.round(totalMs / 60000)} min ·{" "}
              {playlist.is_public ? "public" : "private"}
            </div>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center gap-3">
          <button
            onClick={() => playQueue(tracks)}
            disabled={tracks.length === 0}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-glow text-primary-foreground px-6 py-3 rounded-sm font-semibold uppercase tracking-widest text-sm shadow-red transition disabled:opacity-40"
          >
            <Play size={16} fill="currentColor" />
            Play All
          </button>
          <button
            onClick={() => playQueue([...tracks].sort(() => Math.random() - 0.5))}
            disabled={tracks.length === 0}
            className="inline-flex items-center gap-2 border border-border bg-surface hover:bg-elevated px-5 py-3 rounded-sm font-semibold uppercase tracking-widest text-sm disabled:opacity-40"
          >
            <Shuffle size={16} />
            Shuffle
          </button>
          {isOwner && (
            <>
              <button
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-2 border border-border bg-surface hover:bg-elevated px-4 py-3 rounded-sm font-semibold uppercase tracking-widest text-xs"
              >
                <Settings2 size={14} />
                Edit
              </button>
              <button
                onClick={() => confirm("Delete this playlist?") && delM.mutate()}
                className="inline-flex items-center gap-2 border border-border bg-surface hover:bg-elevated px-4 py-3 rounded-sm font-semibold uppercase tracking-widest text-xs text-primary"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </>
          )}
        </div>
      </section>

      {editing && (
        <div className="px-8 py-6 border-b border-border bg-surface space-y-3 max-w-2xl">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full bg-background border border-border focus:border-primary outline-none rounded-sm px-3 py-2 text-sm"
          />
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Description"
            rows={2}
            className="w-full bg-background border border-border focus:border-primary outline-none rounded-sm px-3 py-2 text-sm"
          />
          <input
            value={cover}
            onChange={(e) => setCover(e.target.value)}
            placeholder="Cover image URL"
            className="w-full bg-background border border-border focus:border-primary outline-none rounded-sm px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            Public (shareable)
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => saveM.mutate()}
              disabled={saveM.isPending}
              className="bg-primary hover:bg-primary-glow text-primary-foreground px-4 py-2 rounded-sm font-semibold uppercase tracking-widest text-xs shadow-red disabled:opacity-50"
            >
              {saveM.isPending ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => setEditing(false)}
              className="border border-border bg-elevated px-4 py-2 rounded-sm text-xs uppercase tracking-widest"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <section className="px-8 py-6">
        {tracks.length === 0 ? (
          <p className="text-muted-foreground">
            No tracks yet. Add some from any artist or search page.
          </p>
        ) : (
          <>
            <div className="hidden md:grid grid-cols-[40px_1fr_140px_40px_40px_40px_60px_60px] gap-4 px-4 pb-2 border-b border-border font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <span>#</span>
              <span>Title</span>
              <span>Plays</span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span className="text-right">Time</span>
            </div>
            <div className="py-2">
              {tracks.map((t, i) => (
                <div key={t.id} className="relative group/row">
                  <TrackRow track={t} index={i} context={tracks} />
                  {isOwner && (
                    <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover/row:opacity-100 transition">
                      <button
                        onClick={() => moveTrack(i, -1)}
                        disabled={i === 0 || reorderM.isPending}
                        className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-20"
                        aria-label={`Move ${t.title} up`}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => moveTrack(i, 1)}
                        disabled={i === tracks.length - 1 || reorderM.isPending}
                        className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-20"
                        aria-label={`Move ${t.title} down`}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        onClick={() => removeM.mutate(t.id)}
                        disabled={removeM.isPending}
                        className="p-1 text-muted-foreground hover:text-primary disabled:opacity-40"
                        aria-label="Remove from playlist"
                        title="Remove from playlist"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <div className="px-8 pb-12">
        <Link
          to="/browse"
          className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary"
        >
          ← Back to browse
        </Link>
        <span className="ml-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Total: {formatDuration(totalMs)}
        </span>
      </div>
    </div>
  );
}
