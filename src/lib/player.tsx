import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Track } from "@/lib/db-types";
import { listLiked, toggleLike as toggleLikeFn } from "@/lib/likes.functions";
import { getTrackDownloadUrl } from "@/lib/audio.functions";
import { listRecentlyPlayed, recordListening } from "@/lib/history.functions";
import {
  clamp,
  getNextQueueIndex,
  getNextRepeatMode,
  getPreviousQueueIndex,
  reorderItems,
} from "@/lib/player-utils";
import { useAuth } from "@/lib/auth-context";

export type RepeatMode = "off" | "all" | "one";

type PlayerState = {
  queue: Track[];
  index: number;
  current: Track | null;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  progress: number;
  durationMs: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  recentlyPlayed: Track[];
  liked: Set<string>;
  playQueue: (queue: Track[], startIndex?: number) => void;
  playTrack: (track: Track) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (ratio: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  clearQueue: () => void;
  toggleLike: (id: string) => void;
};

type PersistedPlayerState = {
  queue: Track[];
  index: number;
  progress: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
};

const PLAYER_STORAGE_KEY = "beatflow-player-state";
const RECENT_STORAGE_KEY = "beatflow-recently-played";
const Ctx = createContext<PlayerState | null>(null);

const readJson = <T,>(key: string): T | null => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
};

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<Track[]>([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [volume, setVolumeState] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [recentlyPlayed, setRecentlyPlayed] = useState<Track[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);
  const progressRef = useRef(0);
  const recordedTrackRef = useRef<string | null>(null);
  const { user } = useAuth();
  const qc = useQueryClient();

  const likedQuery = useQuery({
    queryKey: ["liked"],
    queryFn: () => listLiked(),
    enabled: !!user,
  });
  const liked = useMemo(() => new Set(likedQuery.data?.ids ?? []), [likedQuery.data]);
  const current = queue[index] ?? null;
  const recentlyPlayedQuery = useQuery({
    queryKey: ["recently-played"],
    queryFn: () => listRecentlyPlayed(),
    enabled: !!user,
  });

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    recordedTrackRef.current = null;
  }, [current?.id]);

  useEffect(() => {
    if (recentlyPlayedQuery.data) setRecentlyPlayed(recentlyPlayedQuery.data);
  }, [recentlyPlayedQuery.data]);

  useEffect(() => {
    const persisted = readJson<PersistedPlayerState>(PLAYER_STORAGE_KEY);
    if (persisted?.queue?.length) {
      setQueue(persisted.queue);
      setIndex(Math.max(0, Math.min(persisted.index ?? 0, persisted.queue.length - 1)));
      setProgress(Math.max(0, Math.min(persisted.progress ?? 0, 1)));
      setVolumeState(Math.max(0, Math.min(persisted.volume ?? 0.75, 1)));
      setMuted(Boolean(persisted.muted));
      setShuffle(Boolean(persisted.shuffle));
      if (persisted.repeatMode === "all" || persisted.repeatMode === "one") {
        setRepeatMode(persisted.repeatMode);
      }
    }
    setRecentlyPlayed(readJson<Track[]>(RECENT_STORAGE_KEY) ?? []);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const state: PersistedPlayerState = {
      queue,
      index,
      progress,
      volume,
      muted,
      shuffle,
      repeatMode,
    };
    try {
      localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Playback persistence is optional; the in-memory player remains usable.
    }
  }, [hydrated, queue, index, progress, volume, muted, shuffle, repeatMode]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentlyPlayed));
    } catch {
      // Recently played persistence is optional.
    }
  }, [hydrated, recentlyPlayed]);

  useEffect(() => {
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = "";
      audio.removeAttribute("src");
      audioRef.current = null;
    };
  }, []);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio?.src) return;
    setError(null);
    try {
      await audio.play();
    } catch (playError) {
      setIsPlaying(false);
      setError(playError instanceof Error ? playError.message : "Playback failed");
    }
  }, []);

  const next = useCallback(() => {
    if (!queue.length) return;
    if (repeatMode === "one") {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        void play();
      }
      return;
    }

    const nextIndex = getNextQueueIndex(index, queue.length, shuffle, repeatMode);
    if (nextIndex === null) {
      setIsPlaying(false);
      setProgress(1);
      return;
    }
    setIndex(nextIndex);
    setProgress(0);
  }, [queue.length, index, shuffle, repeatMode, play]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setProgress(0);
      return;
    }
    if (!queue.length) return;
    const previousIndex = getPreviousQueueIndex(index, queue.length, shuffle);
    if (previousIndex !== null) setIndex(previousIndex);
    setProgress(0);
  }, [queue.length, index, shuffle]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => {
      setDurationMs(
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration * 1000
          : (current?.duration_ms ?? 0),
      );
      setIsLoading(false);
      if (progressRef.current > 0) {
        audio.currentTime = progressRef.current * (audio.duration || 0);
      }
    };
    const onTimeUpdate = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setProgress(Math.max(0, Math.min(audio.currentTime / audio.duration, 1)));
      }
    };
    const onPlaying = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setError(null);
      if (current) {
        setRecentlyPlayed((items) => {
          const nextItems = [current, ...items.filter((item) => item.id !== current.id)].slice(
            0,
            20,
          );
          return nextItems;
        });
        if (user && recordedTrackRef.current !== current.id) {
          recordedTrackRef.current = current.id;
          void recordListening({
            data: {
              track_id: current.id,
              progress_ms: Math.round(progressRef.current * (durationMs || current.duration_ms)),
              completed: false,
            },
          })
            .then(() => qc.invalidateQueries({ queryKey: ["recently-played"] }))
            .catch((historyError: unknown) =>
              console.error("Could not record listening history", historyError),
            );
        }
      }
    };
    const onWaiting = () => setIsLoading(true);
    const onCanPlay = () => setIsLoading(false);
    const onEnded = () => next();
    const onError = () => {
      setIsPlaying(false);
      setIsLoading(false);
      setError("This track could not be loaded.");
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [current, next, user, durationMs, qc]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    let cancelled = false;

    if (!current) {
      audio.pause();
      audio.removeAttribute("src");
      setIsPlaying(false);
      setIsLoading(false);
      setError(null);
      return;
    }

    if (!current.audio_path) {
      audio.pause();
      audio.removeAttribute("src");
      setIsPlaying(false);
      setIsLoading(false);
      setError("No audio file is available for this track.");
      return;
    }

    if (!user) {
      audio.pause();
      audio.removeAttribute("src");
      setIsPlaying(false);
      setIsLoading(false);
      setError("Sign in to play uploaded audio.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setDurationMs(current.duration_ms);
    void getTrackDownloadUrl({ data: { track_id: current.id } })
      .then(({ download_url }) => {
        if (cancelled) return;
        audio.src = download_url;
        audio.load();
        if (isPlayingRef.current) void play();
      })
      .catch((loadError: unknown) => {
        if (cancelled) return;
        setIsPlaying(false);
        setIsLoading(false);
        setError(loadError instanceof Error ? loadError.message : "Could not load audio");
      });

    return () => {
      cancelled = true;
      audio.pause();
    };
  }, [current, user, play]);

  const playQueue = useCallback((tracks: Track[], startIndex = 0) => {
    if (!tracks.length) return;
    setQueue(tracks);
    setIndex(Math.max(0, Math.min(startIndex, tracks.length - 1)));
    setProgress(0);
    setError(null);
    setIsPlaying(true);
  }, []);

  const playTrack = useCallback((track: Track) => {
    setQueue([track]);
    setIndex(0);
    setProgress(0);
    setError(null);
    setIsPlaying(true);
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!current || !audio?.src) {
      setError("No playable audio is available.");
      return;
    }
    if (audio.paused) {
      setIsPlaying(true);
      void play();
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [current, play]);

  const toggleMute = useCallback(() => setMuted((value) => !value), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      if (event.code === "Space") {
        event.preventDefault();
        toggle();
      } else if (event.code === "ArrowLeft") {
        prev();
      } else if (event.code === "ArrowRight") {
        next();
      } else if (event.code === "KeyM") {
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggle, prev, next, toggleMute]);

  const seek = useCallback((ratio: number) => {
    const audio = audioRef.current;
    const nextProgress = clamp(ratio, 0, 1);
    setProgress(nextProgress);
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = nextProgress * audio.duration;
    }
  }, []);

  const setVolume = useCallback((nextVolume: number) => {
    setVolumeState(clamp(nextVolume, 0, 1));
    if (nextVolume > 0) setMuted(false);
  }, []);

  const toggleShuffle = useCallback(() => setShuffle((value) => !value), []);
  const cycleRepeat = useCallback(() => {
    setRepeatMode((mode) => getNextRepeatMode(mode));
  }, []);

  const addToQueue = useCallback((track: Track) => {
    setQueue((items) => [...items, track]);
  }, []);

  const removeFromQueue = useCallback((removeIndex: number) => {
    setQueue((items) => {
      if (removeIndex < 0 || removeIndex >= items.length) return items;
      const nextItems = items.filter((_, itemIndex) => itemIndex !== removeIndex);
      setIndex((currentIndex) => {
        if (removeIndex < currentIndex) return Math.max(0, currentIndex - 1);
        if (removeIndex === currentIndex) return Math.min(currentIndex, nextItems.length - 1);
        return currentIndex;
      });
      if (!nextItems.length) {
        setIsPlaying(false);
        setProgress(0);
      }
      return nextItems;
    });
  }, []);

  const reorderQueue = useCallback(
    (fromIndex: number, toIndex: number) => {
      const currentId = current?.id;
      setQueue((items) => {
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= items.length ||
          toIndex >= items.length ||
          fromIndex === toIndex
        ) {
          return items;
        }
        const nextItems = reorderItems(items, fromIndex, toIndex);
        if (currentId) {
          setIndex(nextItems.findIndex((track) => track.id === currentId));
        }
        return nextItems;
      });
    },
    [current?.id],
  );

  const clearQueue = useCallback(() => {
    setQueue([]);
    setIndex(0);
    setProgress(0);
    setIsPlaying(false);
    setError(null);
  }, []);

  const toggleLike = useCallback(
    async (id: string) => {
      if (!user) return;
      const nowLiked = !liked.has(id);
      qc.setQueryData<{ ids: string[]; tracks: Track[] }>(["liked"], (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          ids: nowLiked ? [...prev.ids, id] : prev.ids.filter((x) => x !== id),
        };
      });
      try {
        await toggleLikeFn({ data: { track_id: id, liked: nowLiked } });
        await qc.invalidateQueries({ queryKey: ["liked"] });
      } catch {
        await qc.invalidateQueries({ queryKey: ["liked"] });
      }
    },
    [user, liked, qc],
  );

  const value = useMemo<PlayerState>(
    () => ({
      queue,
      index,
      current,
      isPlaying,
      isLoading,
      error,
      progress,
      durationMs,
      volume,
      muted,
      shuffle,
      repeatMode,
      recentlyPlayed,
      liked,
      playQueue,
      playTrack,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      addToQueue,
      removeFromQueue,
      reorderQueue,
      clearQueue,
      toggleLike,
    }),
    [
      queue,
      index,
      current,
      isPlaying,
      isLoading,
      error,
      progress,
      durationMs,
      volume,
      muted,
      shuffle,
      repeatMode,
      recentlyPlayed,
      liked,
      playQueue,
      playTrack,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      addToQueue,
      removeFromQueue,
      reorderQueue,
      clearQueue,
      toggleLike,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePlayer() {
  const context = useContext(Ctx);
  if (!context) throw new Error("usePlayer must be used inside PlayerProvider");
  return context;
}
