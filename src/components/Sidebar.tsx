import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  Home,
  Search,
  Library,
  Disc3,
  Flame,
  Radio,
  Heart,
  Plus,
  User,
  LogIn,
  Upload,
} from "lucide-react";
import { useQuery, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listMyPlaylists, createPlaylist } from "@/lib/playlists.functions";
import { listEditorialPlaylists } from "@/lib/catalog.functions";
import { getMyProfile } from "@/lib/profile.functions";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

const baseNav = [
  { to: "/", label: "HOME", icon: Home },
  { to: "/browse", label: "BROWSE", icon: Flame },
  { to: "/search", label: "SEARCH", icon: Search },
];

export function Sidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const nav = user ? [...baseNav, { to: "/upload", label: "UPLOAD", icon: Upload }] : baseNav;
  const mobileNav = user
    ? [
        ...nav,
        { to: "/library", label: "LIBRARY", icon: Library },
        { to: "/profile", label: "PROFILE", icon: User },
      ]
    : nav;
  const navigate = useNavigate();
  const qc = useQueryClient();

  const editorial = useSuspenseQuery({
    queryKey: ["editorial-playlists"],
    queryFn: () => listEditorialPlaylists(),
  });
  const mine = useQuery({
    queryKey: ["my-playlists"],
    queryFn: () => listMyPlaylists(),
    enabled: !!user,
  });
  const profile = useQuery({
    queryKey: ["profile"],
    queryFn: () => getMyProfile(),
    enabled: !!user,
  });

  const createM = useMutation({
    mutationFn: () => createPlaylist({ data: { title: "New Playlist" } }),
    onSuccess: ({ id }) => {
      qc.invalidateQueries({ queryKey: ["my-playlists"] });
      navigate({ to: "/playlist/$id", params: { id } });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not create playlist"),
  });

  return (
    <>
      <aside className="hidden md:flex w-[260px] shrink-0 flex-col gap-4 p-4 bg-surface border-r border-border h-full">
        <Link to="/" className="flex items-center gap-2 px-2 py-3">
          <div className="w-9 h-9 rounded-full bg-background border-2 border-primary flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-primary" />
          </div>
          <div className="font-display text-2xl leading-none">
            SOUND<span className="text-primary">RAGE</span>
          </div>
        </Link>

        <nav className="flex flex-col gap-1">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = to === "/" ? path === "/" : path.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold tracking-wide uppercase transition-colors ${
                  active
                    ? "bg-overlay text-foreground border-l-2 border-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-elevated"
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
          {user && (
            <Link
              to="/library"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold tracking-wide uppercase transition-colors ${
                path.startsWith("/library")
                  ? "bg-overlay text-foreground border-l-2 border-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-elevated"
              }`}
            >
              <Library size={18} />
              LIBRARY
            </Link>
          )}
        </nav>

        <div className="mt-2 flex items-center justify-between px-3">
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            // Playlists
          </span>
          {user && (
            <button
              onClick={() => createM.mutate()}
              disabled={createM.isPending}
              className="text-primary hover:text-primary-glow disabled:opacity-50"
              aria-label="New playlist"
              title="New playlist"
            >
              <Plus size={16} />
            </button>
          )}
          {!user && <Disc3 size={14} className="text-primary" />}
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin -mx-1 px-1">
          <ul className="flex flex-col gap-1">
            {user && (
              <li>
                <Link
                  to="/library"
                  className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-foreground hover:bg-elevated"
                >
                  <div className="w-8 h-8 rounded-sm bg-gradient-to-br from-primary to-primary-dim grid place-items-center">
                    <Heart size={14} fill="currentColor" />
                  </div>
                  <span className="truncate">Liked Tracks</span>
                </Link>
              </li>
            )}
            {mine.data?.map((p) => (
              <li key={p.id}>
                <Link
                  to="/playlist/$id"
                  params={{ id: p.id }}
                  className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-elevated"
                >
                  {p.cover_url && (
                    <img src={p.cover_url} alt="" className="w-8 h-8 rounded-sm object-cover" />
                  )}
                  <span className="truncate">{p.title}</span>
                </Link>
              </li>
            ))}
            {(mine.data?.length ?? 0) > 0 && editorial.data?.length ? (
              <li className="px-3 pt-3 pb-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                // editor picks
              </li>
            ) : null}
            {editorial.data?.map((p) => (
              <li key={p.id}>
                <Link
                  to="/playlist/$id"
                  params={{ id: p.id }}
                  className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-elevated"
                >
                  {p.cover_url && (
                    <img src={p.cover_url} alt="" className="w-8 h-8 rounded-sm object-cover" />
                  )}
                  <span className="truncate">{p.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {user ? (
          <Link
            to="/profile"
            className="border-t border-border pt-3 px-2 flex items-center gap-2 hover:text-primary text-foreground"
          >
            {profile.data?.avatar_url ? (
              <img
                src={profile.data.avatar_url}
                alt=""
                className="w-7 h-7 rounded-full object-cover border border-primary"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-overlay border border-primary grid place-items-center text-xs font-display">
                {(profile.data?.display_name?.[0] ?? user.email?.[0] ?? "?").toUpperCase()}
              </div>
            )}
            <span className="truncate text-sm">{profile.data?.display_name ?? user.email}</span>
          </Link>
        ) : (
          <Link
            to="/auth"
            className="border-t border-border pt-3 px-2 flex items-center gap-2 text-foreground hover:text-primary"
          >
            <LogIn size={16} />
            <span className="font-mono text-[11px] uppercase tracking-widest">Sign in</span>
          </Link>
        )}

        <div className="px-2 flex items-center gap-2">
          <Radio size={14} className="text-primary" />
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            v0.2 — riot build
          </span>
        </div>
      </aside>
      <nav
        aria-label="Mobile navigation"
        className={`md:hidden fixed left-0 right-0 bottom-[110px] z-40 h-14 bg-surface border-t border-border grid ${
          user ? "grid-cols-6" : "grid-cols-3"
        } items-center px-1`}
      >
        {mobileNav.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? path === "/" : path.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              aria-label={label}
              className={`h-full flex flex-col items-center justify-center gap-1 font-mono text-[9px] uppercase tracking-widest ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
