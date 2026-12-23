import {
  Heart,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Download,
  ListMusic,
  X,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { usePlayer } from "@/lib/player";
import { formatDuration } from "@/lib/db-types";
import { useAuth } from "@/lib/auth-context";
import { useMutation } from "@tanstack/react-query";
import { getTrackDownloadUrl } from "@/lib/audio.functions";
import { toast } from "sonner";
import { useState } from "react";

export function PlayerBar() {
  const {
    current,
    isPlaying,
    isLoading,
    error,
    toggle,
    next,
    prev,
    progress,
    durationMs,
    seek,
    volume,
    muted,
    setVolume,
    toggleMute,
    shuffle,
    toggleShuffle,
    repeatMode,
    cycleRepeat,
    queue,
    index,
    removeFromQueue,
    reorderQueue,
    clearQueue,
    liked,
    toggleLike,
  } = usePlayer();
  const { user } = useAuth();
  const [queueOpen, setQueueOpen] = useState(false);

  const downloadM = useMutation({
    mutationFn: async () => {
      if (!current) throw new Error("No track");
      const { download_url } = await getTrackDownloadUrl({ data: { track_id: current.id } });
      const a = document.createElement("a");
      a.href = download_url;
      a.download = `${current.title} - ${current.artist_name}`;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    },
    onSuccess: () => toast.success("Download started"),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Download failed"),
  });

  if (!current) {
    return (
      <div className="h-[90px] bg-surface border-t border-border flex items-center justify-center text-muted-foreground text-sm">
        Pick a track to start the rage.
      </div>
    );
  }

  const elapsed = (durationMs || current.duration_ms) * progress;
  const isLiked = liked.has(current.id);

  return (
    <div className="h-[110px] md:h-[90px] bg-surface border-t border-border grid grid-cols-[1fr_auto] md:grid-cols-3 items-center px-3 md:px-4 gap-2 md:gap-4 relative">
      <div className="absolute left-0 right-0 top-0 h-[2px] bg-overlay">
        <div className="h-full bg-primary shadow-red" style={{ width: `${progress * 100}%` }} />
      </div>

      <div className="flex items-center gap-2 md:gap-3 min-w-0">
        <div className="relative shrink-0">
          {current.cover_url && (
            <img
              src={current.cover_url}
              alt=""
              className={`w-14 h-14 object-cover rounded-sm ${isPlaying ? "shadow-red" : ""}`}
            />
          )}
          {isPlaying && (
            <div className="absolute -bottom-1 -right-1 flex items-end gap-[2px] bg-background/80 px-1 py-0.5 rounded-sm">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-[2px] h-3 bg-primary waveform-bar"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">{current.title}</div>
          <div className="text-xs text-muted-foreground truncate uppercase tracking-wide">
            {current.artist_name}
          </div>
        </div>
        {user && (
          <button
            onClick={() => toggleLike(current.id)}
            className={`ml-2 p-2 rounded-full hover:bg-elevated transition ${isLiked ? "text-primary" : "text-muted-foreground"}`}
            aria-label="Like"
          >
            <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
          </button>
        )}
        {user && current.audio_path && (
          <button
            onClick={() => downloadM.mutate()}
            disabled={downloadM.isPending}
            className="ml-1 p-2 rounded-full hover:bg-elevated transition text-muted-foreground hover:text-foreground disabled:opacity-50"
            aria-label="Download"
          >
            <Download size={18} />
          </button>
        )}
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleShuffle}
            className={shuffle ? "text-primary" : "text-muted-foreground hover:text-foreground"}
            aria-label={shuffle ? "Disable shuffle" : "Enable shuffle"}
            aria-pressed={shuffle}
          >
            <Shuffle size={16} />
          </button>
          <button
            onClick={prev}
            className="text-foreground hover:text-primary"
            aria-label="Previous"
          >
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button
            onClick={toggle}
            className="w-10 h-10 rounded-full bg-primary hover:bg-primary-glow text-primary-foreground grid place-items-center shadow-red transition"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" className="ml-0.5" />
            )}
          </button>
          <button onClick={next} className="text-foreground hover:text-primary" aria-label="Next">
            <SkipForward size={20} fill="currentColor" />
          </button>
          <button
            onClick={cycleRepeat}
            className={
              repeatMode === "off" ? "text-muted-foreground hover:text-foreground" : "text-primary"
            }
            aria-label={`Repeat: ${repeatMode}`}
            aria-pressed={repeatMode !== "off"}
          >
            <Repeat size={16} />
          </button>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
          <span className="text-primary">{formatDuration(elapsed)}</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.001"
            value={progress}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Seek"
            className="w-32 sm:w-72 accent-primary"
          />
          <span>{formatDuration(durationMs || current.duration_ms)}</span>
        </div>
      </div>

      <div className="hidden md:flex items-center justify-end gap-2 text-muted-foreground">
        <button
          onClick={toggleMute}
          aria-label={muted ? "Unmute" : "Mute"}
          aria-pressed={muted}
          className="hover:text-foreground"
        >
          {muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={muted ? 0 : volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          aria-label="Volume"
          className="w-24 accent-primary"
        />
        <button
          onClick={() => setQueueOpen((open) => !open)}
          aria-label="Open queue"
          aria-expanded={queueOpen}
          className={queueOpen ? "text-primary" : "hover:text-foreground"}
        >
          <ListMusic size={18} />
        </button>
      </div>

      {isLoading && (
        <span className="absolute left-1/2 -translate-x-1/2 bottom-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Loading audio…
        </span>
      )}
      {error && (
        <span
          role="alert"
          className="absolute left-1/2 -translate-x-1/2 bottom-1 font-mono text-[10px] uppercase tracking-widest text-primary"
        >
          {error}
        </span>
      )}

      {queueOpen && (
        <div className="absolute bottom-full right-4 w-[min(360px,calc(100vw-2rem))] max-h-[60vh] overflow-y-auto bg-surface border border-border rounded-t-md shadow-red-strong">
          <div className="sticky top-0 bg-surface border-b border-border p-3 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-widest">
              // queue · {queue.length}
            </span>
            <button
              onClick={clearQueue}
              disabled={!queue.length}
              className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-primary disabled:opacity-40"
            >
              Clear
            </button>
          </div>
          {queue.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">The queue is empty.</p>
          ) : (
            queue.map((track, trackIndex) => (
              <div
                key={`${track.id}-${trackIndex}`}
                className={`p-3 border-b border-border flex items-center gap-2 ${
                  trackIndex === index ? "bg-elevated" : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold truncate">{track.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{track.artist_name}</div>
                </div>
                <button
                  onClick={() => reorderQueue(trackIndex, trackIndex - 1)}
                  disabled={trackIndex === 0}
                  aria-label={`Move ${track.title} up`}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-20"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  onClick={() => reorderQueue(trackIndex, trackIndex + 1)}
                  disabled={trackIndex === queue.length - 1}
                  aria-label={`Move ${track.title} down`}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-20"
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  onClick={() => removeFromQueue(trackIndex)}
                  aria-label={`Remove ${track.title} from queue`}
                  className="text-muted-foreground hover:text-primary"
                >
                  <X size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
