# Notchbook

**Find what you saved.**

Notchbook is a personal developer library for commands, snippets, notes, links, and skills. The UI demo includes a responsive library, collections and tags, search, clipboard tools, favorites, and all five add/edit forms.

![Notchbook library in dark mode](docs/screenshots/library-dark.webp)

[Mobile library](docs/screenshots/library-mobile.webp) · [Landing page](docs/screenshots/landing.webp) · [Figma design](https://www.figma.com/design/x91hPETlMV6FU1fcY1brLk)

## Run locally

Use Node from `.nvmrc` and npm.

```sh
nvm use
npm ci
npm run dev
```

Open `http://localhost:3000` for the landing page or `http://localhost:3000/app` for the demo library. Press **Ctrl+K** or **⌘K** in the library to open search. Saved items and favorites are stored in this browser. Without Supabase settings, the library and account forms run in demo mode.

## Connect Supabase Auth

Copy the Project URL and Publishable key from Supabase **Connect** into `.env.local` using the names in [`.env.example`](.env.example). Set `NEXT_PUBLIC_SITE_URL` to the origin you actually open, then restart Next.js. With both Supabase values set, email sign-up, sign-in, password reset, and sign-out use Supabase, and the library requires a session.

In Supabase **Authentication → URL Configuration**, add both redirect URLs for each origin you use. For local development, add:

- `http://localhost:3000/auth/callback/confirm`
- `http://localhost:3000/auth/callback/recover`

Keep the default email links that use `{{ .ConfirmationURL }}` and open confirmation and recovery emails in the browser that requested them. Supabase’s built-in email provider sends to project team addresses. Configure custom SMTP before testing with other email addresses. [Supabase email setup](https://supabase.com/docs/guides/auth/auth-smtp)

This phase uses `@supabase/supabase-js` for Auth and `@supabase/ssr` to keep sessions in cookies for the server-rendered routes. With Auth enabled, local library data is stored separately for each account in the browser.

## Checks

```sh
npx playwright install chromium
npm run check
```

| Script              | Purpose                                           |
| ------------------- | ------------------------------------------------- |
| `npm run lint`      | ESLint and Prettier checks                        |
| `npm run typecheck` | App Router route types and strict TypeScript      |
| `npm test`          | Vitest unit and component tests                   |
| `npm run build`     | Optimized Next.js build                           |
| `npm run test:e2e`  | Playwright and axe against the built app          |
| `npm run start`     | Serve the production build                        |
| `npm run check`     | Lint, types, unit tests, build, and browser tests |

The browser suite covers demo mode. If you have configured `.env.local`, run it with `NEXT_PUBLIC_SUPABASE_URL= NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY= npm run check`.

Set `PLAYWRIGHT_CHANNEL=chrome` to use an installed Google Chrome. The responsive tests save screenshots under `test-results/` for both themes at 390, 768, 1024, and 1440 px.

## Deploy to Vercel

Import the repository as a Next.js project with Node 24. Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin so social metadata points at the deployment. It defaults to `http://localhost:3000` in local development. The full public configuration is in [`.env.example`](.env.example). Set the two public Supabase values there to enable Auth, and add the corresponding callback URLs in Supabase.

The production CSP gives Next.js and next-themes bootstrap scripts a fresh nonce per document and blocks inline script attributes. HTML pages render per request so the nonce can be embedded. Static assets can still be cached. See the [Next.js CSP guidance](https://nextjs.org/docs/app/guides/content-security-policy).

## Project layout

- `src/app` contains App Router routes, layouts, metadata, and fallback screens.
- `src/components` contains shared primitives and the library, landing, and auth UI.
- `src/domain` defines item types, fields, layouts, and validation.
- `src/data` holds fixtures. `src/lib/item-repository.ts` defines the adapter used by the UI.
- `tests/e2e` covers production navigation, accessibility, keyboard flows, and screenshots.

See the [implementation plan](docs/IMPLEMENTATION_PLAN.md) for the Figma inventory and [verification notes](docs/UI_VERIFICATION.md) for the browser checks and design comparison. The landing art is from the [CC0 3dicons collection](https://old.3dicons.co/).

## Supporting packages

Radix supplies the shadcn behavior primitives. Class Variance Authority, clsx, and tailwind-merge compose their styles, and Lucide supplies app icons. Hook Form Resolvers connects Zod to React Hook Form. Vite supplies Vitest’s required runtime, and jsdom plus Testing Library’s user-event and jest-dom provide DOM interactions and assertions in tests.

## Next phase

Add owner-scoped tables and Row Level Security, then replace browser persistence and search behind `ItemRepository`. Use `pg_trgm` for partial and fuzzy matching.
