import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import type { Album, Playlist } from "@/lib/db-types";

type Props = {
  cover: string | null;
  title: string;
  subtitle: string;
  to: string;
  params?: Record<string, string>;
  onPlay?: () => void;
  badge?: string;
};

export function MediaCard({ cover, title, subtitle, to, params, onPlay, badge }: Props) {
  return (
    <div className="group relative bg-surface hover:bg-elevated p-4 rounded-md transition-colors">
      <Link to={to as never} params={params as never} className="block">
        <div className="relative mb-3 overflow-hidden">
          {cover && (
            <img
              src={cover}
              alt={title}
              loading="lazy"
              decoding="async"
              className="w-full aspect-square object-cover rounded-sm shadow-card group-hover:scale-[1.02] transition-transform"
            />
          )}
          {badge && (
            <span className="absolute top-2 left-2 font-mono text-[10px] uppercase tracking-widest bg-primary text-primary-foreground px-2 py-1">
              {badge}
            </span>
          )}
        </div>
        <div className="space-y-1">
          <div className="font-semibold text-foreground truncate">{title}</div>
          <div className="text-xs text-muted-foreground truncate uppercase tracking-wide">
            {subtitle}
          </div>
        </div>
      </Link>
      {onPlay && (
        <button
          onClick={onPlay}
          className="absolute bottom-14 right-6 w-12 h-12 rounded-full bg-primary text-primary-foreground grid place-items-center shadow-red translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all hover:bg-primary-glow"
          aria-label={`Play ${title}`}
        >
          <Play size={18} fill="currentColor" className="ml-0.5" />
        </button>
      )}
    </div>
  );
}

export function AlbumCardX({ album }: { album: Album }) {
  return (
    <MediaCard
      cover={album.cover_url}
      title={album.title}
      subtitle={`${album.year ?? ""} · ${album.artist_name}`}
      to="/album/$id"
      params={{ id: album.id }}
    />
  );
}

export function PlaylistCardX({ playlist }: { playlist: Playlist }) {
  return (
    <MediaCard
      cover={playlist.cover_url}
      title={playlist.title}
      subtitle={playlist.description ?? ""}
      to="/playlist/$id"
      params={{ id: playlist.id }}
      badge={`${playlist.track_count} TRX`}
    />
  );
}
