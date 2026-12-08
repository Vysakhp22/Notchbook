# Notchbook

**Find what you saved.**

Live app: https://notchbook.vercel.app/

Notchbook stores commands, snippets, notes, links, and skills in a private Supabase library. Each account has its own items, collections, tags, favorites, and recently used items.

## Features

- Collections are optional. Find items without a collection in Unsorted.

## Run locally

Use the Node version in `.nvmrc`.

```sh
nvm use
npm ci
cp .env.example .env.local
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from Supabase **Connect**. Set `NEXT_PUBLIC_SITE_URL` to the origin you open. The local default is `http://localhost:3000`.

Apply the files in [`supabase/migrations`](supabase/migrations) to the intended project using an administrator SQL session. [The security check](supabase/checks/library_security.sql) lists public table policies and anonymous grants. The app uses the publishable key and each user's own session for database requests.

In **Authentication → URL Configuration**, set the Site URL and allow these callbacks. Add the matching paths for each deployment origin.

- `http://localhost:3000/auth/callback/confirm`
- `http://localhost:3000/auth/callback/recover`

Keep Supabase email templates linked through `{{ .ConfirmationURL }}`. Open confirmation and recovery links in the browser that requested them. For delivery to addresses outside the project team, configure custom SMTP. [Supabase Auth email setup](https://supabase.com/docs/guides/auth/auth-smtp)

```sh
npm run dev
```

Open `http://localhost:3000`. After signing in, open `/app` and press **Ctrl+K** or **⌘K** to search.

## Tests

```sh
npx playwright install chromium
npm run check
```

`npm run check` runs lint, strict type checking, unit tests, a production build, and the public browser suite. To verify authenticated flows, set the four `E2E_USER_*` variables and `E2E_SUPABASE_DEV_URL` in the ignored `.env.local`. Build against that same dedicated DEV project, then run:

```sh
npm run build
npm run test:e2e:dev
```

The DEV suite signs in as the two existing test users. It checks that the build points to the explicitly allowed DEV origin before submitting credentials. It creates isolated test records and cleans up only its own records with owner filters. Run it only against a dedicated DEV project. Browser recordings are disabled. The two browser session files live in the ignored, private `playwright/.auth/` directory. Set `PLAYWRIGHT_CHANNEL=chrome` to use an installed Chrome browser.

## Deploy to Vercel

Follow the [Vercel deployment guide](docs/DEPLOYMENT.md) to set up the production database, configure Vercel and Supabase Auth, and smoke test the live site. Use the Next.js preset and Node 24. Production uses its own Supabase project, while Preview and Development use the dev project. [`.env.example`](.env.example) lists the app variables and local test settings.

HTML renders per request so Next.js can apply script CSP nonces. The CSP allows browser database requests to the configured Supabase origin. GitHub repository details are fetched on demand from GitHub’s public API. Other links show details derived from the URL itself.

## Code layout

- `src/app` contains routes, metadata, loading states, and errors.
- `src/components` contains the UI. Sonner supplies the shared notification surface.
- `src/domain` contains the item registry and validation schemas.
- `src/lib/item-repository.ts` contains authenticated library mutations and search.
- `supabase/` contains the schema, ownership policies, and verification SQL.
- `tests/` contains test data and browser suites.

See [Backlog](docs/BACKLOG.md) for work outside this release.
