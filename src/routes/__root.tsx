import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import bebasNeueLatin from "@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff2?url";
import dmSansLatin from "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2?url";
import jetbrainsMonoLatin from "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url";

import { PlayerProvider } from "@/lib/player";
import { Sidebar } from "@/components/Sidebar";
import { PlayerBar } from "@/components/PlayerBar";
import { AuthProvider } from "@/lib/auth-context";
import { Toaster } from "@/components/ui/sonner";
import { listEditorialPlaylists } from "@/lib/catalog.functions";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="font-mono text-xs uppercase tracking-widest text-primary mb-2">
          // error
        </div>
        <h1 className="text-display-hero text-foreground">404</h1>
        <h2 className="mt-2 text-display-section text-muted-foreground">SIGNAL LOST</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          That track isn't in the catalog. Head back to the noise.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold uppercase tracking-widest text-primary-foreground shadow-red hover:bg-primary-glow transition"
          >
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    console.error("[ErrorBoundary]", error);
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="font-mono text-xs uppercase tracking-widest text-primary mb-2">
          // system fault
        </div>
        <h1 className="text-display-section text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something distorted the signal. Try again or head home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-sm bg-primary px-4 py-2 text-sm font-semibold uppercase tracking-widest text-primary-foreground hover:bg-primary-glow transition"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-sm border border-border bg-elevated px-4 py-2 text-sm font-semibold uppercase tracking-widest text-foreground hover:bg-overlay transition"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["editorial-playlists"],
      queryFn: () => listEditorialPlaylists(),
    });
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SOUNDRAGE — Music for the unfiltered" },
      {
        name: "description",
        content:
          "SOUNDRAGE is a music streaming experience built for raw, edgy listening — industrial, punk, synthwave, and everything that bites back.",
      },
      { name: "author", content: "SOUNDRAGE" },
      { property: "og:title", content: "SOUNDRAGE — Music for the unfiltered" },
      {
        property: "og:description",
        content:
          "Industrial brutalism meets vinyl culture. Stream the loudest corners of the spectrum.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      // Preload the primary self-hosted font subsets to eliminate FOUT on first paint sitewide.
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: bebasNeueLatin,
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: dmSansLatin,
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: jetbrainsMonoLatin,
        crossOrigin: "anonymous",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PlayerProvider>
          <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden">
            <div className="flex flex-1 min-h-0">
              <Sidebar />
              <main className="flex-1 overflow-y-auto scrollbar-thin relative pb-14 md:pb-0">
                <Outlet />
              </main>
            </div>
            <PlayerBar />
          </div>
          <Toaster />
        </PlayerProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
