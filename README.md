# Beatflow / SOUNDRAGE

Beatflow is a full-stack music streaming application branded as **SOUNDRAGE**. It uses React, TanStack Start, Supabase, PostgreSQL, and Tailwind CSS to provide server-rendered catalog pages, authentication, playlists, search, real audio playback, upload, listening history, and signed audio downloads.

## Features

- Server-rendered home, browse, search, artist, album, and playlist pages
- Supabase email/password authentication
- Personal playlists, liked tracks, profile, and library pages
- PostgreSQL full-text search across artists, albums, and tracks
- Real global audio playback with seek, volume, mute, shuffle, repeat, queue management, and keyboard controls
- Persistent player state and recently played tracks
- Listening-history-based popular tracks and recommendations
- Functional genre filtering and album detail pages
- Browser audio upload to a private Supabase Storage bucket
- Signed audio download URLs
- Responsive brutalist/industrial interface
- Mobile navigation and responsive player/track layouts
- Row-Level Security policies for user-owned data
- Vitest unit tests and Playwright browser smoke tests

## Tech Stack

- React 19
- TypeScript 5
- TanStack Start and TanStack Router
- TanStack Query
- Vite 8
- Supabase Auth, PostgreSQL, and Storage
- Tailwind CSS 4
- Radix UI and shadcn/ui components
- Zod

## Project Structure

```text
Beatflow-main/
├── src/
│   ├── components/          # Player, sidebar, track rows, UI components
│   ├── integrations/
│   │   └── supabase/        # Browser/server Supabase clients and auth middleware
│   ├── lib/                 # Catalog, auth, playlist, profile, audio, and player logic
│   ├── routes/              # File-based TanStack routes
│   ├── router.tsx           # Router and QueryClient setup
│   ├── server.ts            # Server and CSP setup
│   └── styles.css           # Tailwind theme and application styles
├── tests/
│   └── e2e/                 # Playwright browser smoke tests
├── .github/
│   └── workflows/ci.yml     # Typecheck, lint, tests, dependency audit, and build
├── supabase/
│   ├── config.toml          # Supabase project configuration
│   ├── migrations/          # Database schema, functions, RLS, and storage policies
│   └── seed.sql             # Demo catalog and storage bucket seed
├── .env.example             # Environment variable template
├── package.json             # Scripts and dependencies
├── package-lock.json        # Locked dependency versions
├── run.bat                  # Windows development launcher
├── vite.config.ts           # Vite and TanStack Start configuration
├── vitest.config.ts         # Unit test configuration
├── playwright.config.ts     # Browser test configuration
├── LICENSE                 # MIT license
└── tsconfig.json            # TypeScript configuration
```

## Requirements

- Node.js 20.19 or newer (or 22.12 or newer)
- npm
- A Supabase project
- Supabase CLI access for migrations and seeding

## Environment Configuration

Copy `.env.example` to `.env` and replace the placeholders. The app needs these four values:

```env
SUPABASE_URL="https://your-project-ref.supabase.co"
VITE_SUPABASE_URL="https://your-project-ref.supabase.co"

SUPABASE_PUBLISHABLE_KEY="your-publishable-key"
VITE_SUPABASE_PUBLISHABLE_KEY="your-publishable-key"
```

`VITE_` values are embedded in the browser build, so they must be present in the hosting provider's build environment. The unprefixed URL and publishable key are needed by server-side functions at runtime. Keep the URL and publishable key paired to the same Supabase project.

Do not set `SUPABASE_SERVICE_ROLE_KEY` for the normal deployment. It bypasses RLS and is not required by ordinary app flows. Never place a secret/service-role key in a `VITE_` variable, commit `.env`, or expose a service-role key in browser code. The publishable key is intended for client-side use when RLS is correctly enabled.

## Installation

```powershell
cd E:\Beatflow-main
npm install
```

## Supabase Setup

### 1. Log in and link the project

```powershell
npx supabase login
npx supabase link --project-ref your-project-ref
```

### 2. Apply migrations

```powershell
npx supabase db push
```

Alternatively, run the SQL files in `supabase/migrations/` in chronological order from the Supabase SQL Editor.

### 3. Seed the demo catalog

```powershell
npm run seed
```

This applies `supabase/seed.sql`, creates the `audio`, `covers`, and `avatars` storage buckets, and inserts the demo artists, albums, tracks, and playlists. The seed is idempotent and can be rerun.

### 4. Configure authentication

In Supabase Dashboard → Authentication → Providers:

- Keep Email enabled.
- Enable or disable email confirmation according to your desired signup flow.
- Configure Google OAuth only if you want the Google sign-in button to work.
- Set the redirect URL to your app URL, such as `http://localhost:3000/auth`.

## Run the Website

Start the development server:

```powershell
npm run dev
```

Open:

```text
http://localhost:3000
```

On Windows, you can also run:

```powershell
.\run.bat
```

The server will print the active URL if port 3000 is unavailable.

## Browser Upload Flow

1. Open `/auth`.
2. Create an account or sign in.
3. Open `/upload` from the sidebar.
4. Select a catalog track.
5. Choose an audio file.
6. Click **Upload Audio**.

The browser requests a signed upload URL, uploads the file to the private `audio` bucket, and links its storage path to the selected track. The track then exposes a download action for authenticated users.

## Available Scripts

| Script               | Description                                        |
| -------------------- | -------------------------------------------------- |
| `npm run dev`        | Start the Vite/TanStack development server         |
| `npm run build`      | Build client and server production bundles         |
| `npm start`          | Start the production Nitro Node.js server           |
| `npm run build:dev`  | Build in development mode                          |
| `npm run preview`    | Preview the production build                       |
| `npm run seed`       | Run `supabase/seed.sql` against the linked project |
| `npm run typecheck`  | Run TypeScript checks                              |
| `npm run test`       | Run Vitest unit tests                              |
| `npm run test:watch` | Run Vitest in watch mode                           |
| `npm run test:e2e`   | Run Playwright browser smoke tests                 |
| `npm run lint`       | Run ESLint                                         |
| `npm run format`     | Format the project with Prettier                   |

## Database and Storage

The migrations create:

- `profiles`
- `artists`
- `albums`
- `tracks`
- `playlists`
- `playlist_tracks`
- `liked_tracks`
- `listening_history`
- Search triggers and `search_catalog`
- Popular-track and recommendation RPCs
- Atomic playlist add/remove/reorder RPCs
- Track/album consistency trigger
- Database constraints and indexes
- Row-Level Security policies
- Storage policies for `audio`, `covers`, and `avatars`

The `audio` bucket is private. Uploads are restricted to a user's own folder, and downloads use short-lived signed URLs.

The included migrations also:

- Create `listening_history` with user-owned RLS policies.
- Add `get_popular_tracks` and `get_recommended_tracks`.
- Add atomic `add_track_to_playlist`, `remove_track_from_playlist`, and `reorder_playlist_tracks` functions.
- Add constraints for titles, durations, positions, profile lengths, and album years.
- Add a trigger that prevents a track from being assigned to an album owned by a different artist.
- Restrict audio-path updates to a user's own upload folder and the matching track.
- Add indexes for recent tracks, playlists, liked tracks, and listening history.

## GitHub Files

Commit source and configuration files, including:

- `src/`
- `supabase/`
- `package.json`
- `package-lock.json`
- `.env.example`
- `.gitignore`
- `README.md`
- `LICENSE`
- `.github/workflows/ci.yml`
- `tests/e2e/`
- `vite.config.ts`
- `tsconfig.json`
- `eslint.config.js`
- `components.json`
- `run.bat`
- Prettier configuration files

Do not commit:

- `.env`
- Supabase secret/service-role keys
- `node_modules/`
- `dist/`
- `.tanstack/`
- Local audio files
- Local documents or scratch files

The repository `.gitignore` excludes these generated and sensitive paths.

The CI workflow runs typecheck, lint, unit tests, a production dependency audit, and the production build. To enable its read-only Playwright E2E checks, add the GitHub Actions repository variables `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for a Supabase project with the demo catalog seeded. These are the public URL and publishable key only; do not add a service-role key.

## Validation

Before pushing:

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
```

Run browser smoke tests:

```powershell
npx playwright install chromium
npm run test:e2e
```

Then verify:

- `/` loads the seeded home catalog
- `/browse` lists playlists, albums, and artists
- `/browse` filters artists by real genre data
- `/search` returns catalog matches
- `/artist/a1` loads the artist page
- `/album/al1` loads album tracks
- `/playlist/11111111-1111-1111-1111-111111111111` loads the featured playlist
- `/auth` creates/signs in users
- `/upload` uploads and links audio for authenticated users

## Screenshots

No screenshots are committed yet. Add real screenshots to a `docs/screenshots/` directory after capturing the running application. Suggested views:

- Home page
- Browse page with a selected genre
- Search results
- Artist page
- Playlist page
- Upload page
- Mobile navigation and player

Do not use generated or fabricated screenshots in the repository.

## Deployment

Beatflow uses TanStack Start SSR. The Vite build is configured with Nitro's Node server output. **Railway** is the recommended first host because it is a TanStack Start official hosting partner and supports the Node server runtime. The same Nitro output can be adapted to other providers; follow the current [TanStack Start hosting guide](https://tanstack.com/start/latest/docs/framework/react/guide/hosting) when choosing another host.

### Railway setup

1. Push this repository to GitHub and create a Railway project from that repository.
2. Set the build command to `npm run build` and the start command to `npm start`. The build emits `.output/server/index.mjs`; `npm start` runs it.
3. Set the Node.js version to 20.19+ (or 22.12+) if the host does not automatically honor `package.json`'s `engines` field.
4. Add these variables to the Railway service **before the build**:

   | Variable | Used by |
   | --- | --- |
   | `SUPABASE_URL` | Server-side Supabase requests |
   | `SUPABASE_PUBLISHABLE_KEY` | Server-side authenticated/public requests |
   | `VITE_SUPABASE_URL` | Browser bundle, embedded at build time |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser bundle, embedded at build time |

   Use values from the same Supabase project. Do not add the service-role key for a standard deployment.

5. Generate a Railway HTTPS domain. Do not assume or hard-code a domain before Railway assigns it.
6. In Supabase Dashboard → Authentication → URL Configuration, set the Site URL to the assigned HTTPS origin and add that origin's redirect patterns (including `/auth`) to the redirect allow list. Keep localhost redirects only if needed for local development.
7. If Google sign-in is enabled, configure the Google OAuth client and the Supabase callback URL shown in Supabase's Google provider settings. Then allow the production app origin in Supabase's redirect allow list.
8. Confirm email confirmation, sender/SMTP configuration, and password policies in Supabase Authentication settings.
9. Verify private `audio` bucket settings and RLS policies. The upload flow enforces a 50 MiB maximum and an extension/MIME allow list in the app; keep Storage limits and allowed MIME types consistent.
10. Run the launch checks below against the deployed HTTPS domain.

### Production data and launch gates

- Do not run `npm run seed` against production by default; it writes demo catalog data.
- Review local migrations against the remote migration ledger before applying anything. Never replay migrations blindly.
- The audio-path permission migration `20261223163000_audio_upload_permissions.sql` must be applied and its live privileges/policies verified before enabling public uploads. A dedicated authenticated test account is required to test upload and cross-user denial safely.
- Verify signed audio downloads with an authenticated account. The application requests a 60-second signed download URL; this code-level behavior does not prove live Storage configuration is correct.
- Authentication provider settings, production redirect URLs, and the production domain must be verified in the provider dashboards; they cannot be inferred from a successful local build.

### Local production-server check

```powershell
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
npm start
```

Open `http://localhost:3000` (or the host/port printed by the server) and check direct navigation/refresh on `/`, `/browse`, `/search`, `/auth`, and a catalog detail route. The hosting platform should run `npm run build` during deployment and `npm start` for the long-lived SSR server; do not deploy only `dist/client` as a static site.

### Public launch checklist

- [ ] GitHub Actions passes on the deployment commit.
- [ ] Production URL and publishable key are configured before build; server variables are configured at runtime.
- [ ] Supabase Site URL, redirect allow list, email settings, and optional Google OAuth are verified using the actual assigned domain.
- [ ] All intended migrations are reconciled with remote migration history; the audio upload permission fix is live and checked.
- [ ] Private bucket rules, size/MIME restrictions, signed downloads, authenticated upload, and cross-user denial are tested using a dedicated test account.
- [ ] Desktop and mobile routes/player have been checked on the deployed site.
- [ ] No `.env`, service-role key, test data, or local files are tracked in Git.
- [ ] Backups, monitoring/logging, and a rollback plan are in place.

## GitHub Repository Metadata

Suggested repository description:

> Full-stack music streaming application built with React, TanStack Start, Supabase, TypeScript, and Tailwind CSS.

Suggested topics:

- music-streaming
- react
- typescript
- tanstack-start
- supabase
- postgres
- tailwindcss
- music-player
- full-stack

## License

Beatflow is licensed under the [MIT License](./LICENSE).

## Implementation Status

The requested improvement phases have been completed in the current project:

| Phase                                                                | Status    |
| -------------------------------------------------------------------- | --------- |
| Project audit and prioritized plan                                   | Completed |
| Real music player and queue improvements                             | Completed |
| Supabase/database security and hardening                             | Completed |
| Music discovery and recommendations                                  | Completed |
| Playlists, library, and recently played                              | Completed |
| Responsive UI and accessibility                                      | Completed |
| Security and performance improvements                                | Completed |
| Vitest and Playwright testing                                        | Completed |
| README, repository, CI, and MIT license                              | Completed |
| Final typecheck, lint, tests, build, audit, and browser verification | Completed |

Remaining manual actions:

- Rotate any Supabase secret key previously exposed in chat or logs.
- Configure production authentication redirect URLs and Google OAuth credentials if Google sign-in is required.
- Set production environment variables in the deployment platform.
- Create/authenticate GitHub and push the repository.
- Apply and verify the pending audio upload permission migration before enabling production uploads.

## Production Notes

- Do not configure a Supabase service-role key for the normal deployment; it bypasses RLS.
- Reconcile and review migrations before applying them. Do not run the demo seed against production by default.
- Production authentication and Storage settings must be verified in Supabase Dashboard using the assigned domain and a dedicated test account.
