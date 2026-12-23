import { Heart, Play, Pause, Plus, Download, ListPlus } from "lucide-react";
import { usePlayer } from "@/lib/player";
import { formatDuration, type Track } from "@/lib/db-types";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listMyPlaylists, addTrackToPlaylist } from "@/lib/playlists.functions";
import { getTrackDownloadUrl } from "@/lib/audio.functions";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

type Props = { track: Track; index: number; context?: Track[] };

export function TrackRow({ track, index, context }: Props) {
  const { current, isPlaying, playQueue, toggle, liked, toggleLike, addToQueue } = usePlayer();
  const { user } = useAuth();
  const isCurrent = current?.id === track.id;
  const showPause = isCurrent && isPlaying;
  const isLiked = liked.has(track.id);
  const [menuOpen, setMenuOpen] = useState(false);
  const qc = useQueryClient();

  const playlistsQ = useQuery({
    queryKey: ["my-playlists"],
    queryFn: () => listMyPlaylists(),
    enabled: !!user && menuOpen,
  });

  const addM = useMutation({
    mutationFn: (playlist_id: string) =>
      addTrackToPlaylist({ data: { playlist_id, track_id: track.id } }),
    onSuccess: () => {
      toast.success("Added to playlist");
      setMenuOpen(false);
      qc.invalidateQueries({ queryKey: ["my-playlists"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Add failed"),
  });

  const downloadM = useMutation({
    mutationFn: async () => {
      const { download_url } = await getTrackDownloadUrl({ data: { track_id: track.id } });
      const a = document.createElement("a");
      a.href = download_url;
      a.download = `${track.title} - ${track.artist_name}`;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    },
    onSuccess: () => toast.success("Download started"),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Download failed"),
  });

  const onPlay = () => {
    if (isCurrent) return toggle();
    if (context && context.length) {
      const startIdx = context.findIndex((t) => t.id === track.id);
      playQueue(context, Math.max(0, startIdx));
    } else {
      playQueue([track]);
    }
  };

  return (
    <div
      className={`group grid grid-cols-[40px_1fr_auto] md:grid-cols-[40px_1fr_140px_40px_40px_40px_60px_60px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2 rounded-md hover:bg-elevated transition-colors cursor-pointer relative ${
        isCurrent ? "bg-elevated" : ""
      }`}
      onClick={onPlay}
    >
      <div className="flex items-center justify-center">
        <span
          className={`font-mono text-sm group-hover:hidden ${isCurrent ? "text-primary" : "text-muted-foreground"}`}
        >
          {(index + 1).toString().padStart(2, "0")}
        </span>
        <button
          onClick={(event) => {
            event.stopPropagation();
            onPlay();
          }}
          className="grid md:hidden place-items-center text-foreground"
          aria-label={showPause ? "Pause" : "Play"}
        >
          {showPause ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
        </button>
        <button
          onClick={(event) => {
            event.stopPropagation();
            onPlay();
          }}
          className="hidden md:group-hover:grid place-items-center text-foreground"
          aria-label={showPause ? "Pause" : "Play"}
        >
          {showPause ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
        </button>
      </div>

      <div className="flex items-center gap-3 min-w-0">
        {track.cover_url && (
          <img src={track.cover_url} alt="" className="w-10 h-10 rounded-sm object-cover" />
        )}
        <div className="min-w-0">
          <div className={`text-sm font-semibold truncate ${isCurrent ? "text-primary" : ""}`}>
            {track.title}
            {track.explicit && (
              <span className="ml-2 inline-block font-mono text-[9px] px-1 py-[1px] bg-overlay text-muted-foreground rounded-sm align-middle">
                E
              </span>
            )}
          </div>
          <div className="text-xs text-muted-foreground truncate uppercase tracking-wide">
            {track.artist_name} · {track.album_title}
          </div>
          <div className="md:hidden font-mono text-[10px] text-muted-foreground mt-1">
            {formatDuration(track.duration_ms)}
          </div>
        </div>
      </div>

      <div className="hidden md:block font-mono text-xs text-muted-foreground truncate">
        {track.plays ?? ""} plays
      </div>

      {user ? (
        <div className="hidden md:relative md:block" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="opacity-0 group-hover:opacity-100 transition text-muted-foreground hover:text-foreground"
            aria-label="Add to playlist"
          >
            <Plus size={16} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-6 z-30 w-56 bg-surface border border-border rounded-md shadow-red-strong py-1 max-h-72 overflow-y-auto">
              <div className="px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground border-b border-border">
                // add to playlist
              </div>
              {playlistsQ.isLoading && (
                <div className="px-3 py-2 text-xs text-muted-foreground">Loading…</div>
              )}
              {playlistsQ.data?.length === 0 && (
                <div className="px-3 py-2 text-xs text-muted-foreground">No playlists yet</div>
              )}
              {playlistsQ.data?.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addM.mutate(p.id)}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-elevated truncate"
                >
                  {p.title}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <span className="hidden md:block" />
      )}

      <button
        onClick={(event) => {
          event.stopPropagation();
          addToQueue(track);
          toast.success("Added to queue");
        }}
        className="hidden md:block opacity-0 group-hover:opacity-100 transition justify-self-center text-muted-foreground hover:text-foreground"
        aria-label="Add to queue"
      >
        <ListPlus size={16} />
      </button>

      {user && track.audio_path ? (
        <button
          onClick={(e) => {
            e.stopPropagation();
            downloadM.mutate();
          }}
          disabled={downloadM.isPending}
          className="hidden md:block opacity-0 group-hover:opacity-100 transition justify-self-center text-muted-foreground hover:text-foreground disabled:opacity-50"
          aria-label="Download"
        >
          <Download size={16} />
        </button>
      ) : (
        <span className="hidden md:block" />
      )}

      <button
        onClick={(e) => {
          e.stopPropagation();
          if (user) toggleLike(track.id);
          else toast.error("Sign in to like tracks");
        }}
        className={`opacity-100 md:opacity-0 md:group-hover:opacity-100 transition justify-self-end ${
          isLiked ? "text-primary opacity-100" : "text-muted-foreground hover:text-foreground"
        }`}
        aria-label="Like"
      >
        <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
      </button>

      <span className="hidden md:block font-mono text-xs text-muted-foreground text-right">
        {formatDuration(track.duration_ms)}
      </span>
    </div>
  );
}
