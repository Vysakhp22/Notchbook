# Notchbook UI implementation plan

## Figma inventory

The **App** page is the implementation reference. **v1 backup** records the earlier Command Vault design. Use Notchbook wherever the current frames say Stash.

### App (0:1)

**App**

- Home · Dark · 1440 × 1024 (`27:313`)
- Search · Dark · 1440 × 1024 (`28:394`)
- Search · No results · 1440 × 1024 (`28:447`)
- Add Command · Dark · 1440 × 1024 (`29:494`)
- Add Snippet · Dark · 1440 × 1024 (`29:537`)
- Add Note · Dark · 1440 × 1024 (`29:580`)
- Add Link · Dark · 1440 × 1024 (`29:445`)
- Add Skill · Dark · 1440 × 1024 (`29:619`)
- Cards · Command + Snippet · 1440 × 1024 (`30:713`)
- Cards · Note + Link · 1440 × 1024 (`30:818`)
- Cards · Skill · 1440 × 1024 (`30:923`)
- Home · Empty · Dark · 1440 × 1024 (`30:550`)

**Auth**

- Log in · Dark · 1440 × 1024 (`31:748`)
- Sign up · Dark · 1440 × 1024 (`31:790`)
- Forgot password · Dark · 1440 × 1024 (`31:834`)

**Landing**

- Landing · Dark · 1440 × 1024 (`32:771`)

**Mobile**

- Home · Mobile · 390 × 844 (`33:789`)
- Search · Mobile · 390 × 844 (`33:835`)
- Add item · Mobile · 390 × 844 (`33:887`)

**Light mode**

- Search · Light · 1440 × 1024 (`35:820`)
- Home · Light · 1440 × 1024 (`35:873`)
- Add item · Light · 1440 × 1024 (`35:932`)

Components and variant sets

- Stash / Button / Primary (`25:313`)
- Stash / Button / Secondary (`25:315`)
- Stash / Filter / Selected (`25:317`)
- Stash / Filter / Default (`25:319`)
- Stash / Sidebar / Active (`25:321`)
- Stash / Sidebar / Default (`25:323`)
- Stash / Field / Text (`25:325`)
- Stash / Field / Multiline (`25:329`)
- Stash / Search / Bar (`25:333`)
- Stash / Card / Code (`26:313`)
- Stash / Card / Note (`26:354`)
- Stash / Card / Link (`26:395`)
- Stash / Card / Skill (`26:436`)
- Stash / Preview / GitHub Repo (`26:477`)
- Stash / Search / Result (`28:389`)
- Stash / Field / Code (`29:432`)
- Stash / Field / Skill Status (`29:436`)
- Stash / Card / Snippet (`30:662`)
- Stash / Auth / Social Button (`31:746`)
- Stash / Mobile / Item Card (`33:774`)
- Stash / Mobile / Field (`33:781`)
- Stash / Mobile / Code Field (`33:785`)

### v1 backup (21:313)

- Home · 1440 × 1024 (`21:314`)
- Add item · Command · 1440 × 1024 (`21:375`)
- Add item · Snippet · 1440 × 1024 (`21:396`)
- Add item · Note · 1440 × 1024 (`21:417`)
- Add item · Topic · 1440 × 1024 (`21:437`)
- Log in · 1440 × 1024 (`21:458`)
- Sign up · 1440 × 1024 (`21:481`)
- Forgot password · 1440 × 1024 (`21:503`)
- Add item · Link · 1440 × 1024 (`21:519`)
- Search dialog · 1440 × 1024 (`21:543`)
- Home · Empty state · 1440 × 1024 (`21:565`)
- Card components & states · 1440 × 1024 (`21:609`)

Components and variant sets

- Button (`3:2`)
- Input (`3:4`)
- Tag chip (`3:10`)
- Sidebar item (`3:12`)
- Filter chip / Selected (`9:51`)
- Filter chip / Default (`9:53`)
- Status badge (`9:55`)
- Command & snippet card (`9:57`)
- Note card (`9:67`)
- Topic card (`9:73`)
- Form field (`10:56`)
- Multiline field (`10:60`)
- Learning status selector (`10:64`)
- Link card (`18:142`)
- GitHub repo card (`18:150`)
- Command card states (`18:158`)
- Social auth button (`19:169`)
- Search result row (`19:309`)

The current App card sets define Normal, Hover, Copied, and Favorite. There are no dedicated current frames for edit, collections, tags, 404, the error boundary, or loading. Reuse the add form for edit, the Home card grid for collections and tags, and the Home empty-state treatment for fallbacks. Search is an overlay in the app shell. The current mobile references cover Home, search, and add. Light references cover Home, search, and add. Extend shared layouts and theme variables to the other routes and widths.

## Routes and components

| Route                                      | Layout and UI                                                                                        |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `/`                                        | Marketing navigation, hero and live product preview, five feature sections, CTA, footer              |
| `/login`, `/signup`, `/forgot-password`    | Shared AuthForm with validation and local UI feedback                                                |
| `/app`                                     | App shell, sidebar, mobile drawer, search input and command dialog, filters, favorites, recent items |
| `/app/items/new`, `/app/items/[id]/edit`   | Shared registry-driven ItemForm, link preview and skill status                                       |
| `/app/collections/[id]`, `/app/tags/[tag]` | Shared heading, filters, grid, and empty state                                                       |
| Route fallbacks                            | App loading skeletons, 404 and recoverable error UI                                                  |

Place App Router entries in `src/app`, the UI primitives in `src/components/ui`, composed app, landing and auth components in their component folders, schemas and registry in `src/domain`, repository and shared constants in `src/lib`, and fixtures in `src/data`. Keep route entry points as Server Components and interactive state in focused Client Components.

Primitives include Button, Input, Textarea, Select, FormField, Badge, Dialog and Skeleton. Shared app components include Logo, ThemeToggle, TagChip, FilterChips, SearchInput, CopyButton, FavoriteButton, StatusBadge, ItemCard, EmptyState, PageHeader, Sidebar and MobileNavDrawer.

## Data model

An item has an ID, title, type, favorite flag, tags, optional collection, and timestamps. Its payload is a command, snippet with language, note, HTTP(S) link, or skill with a status. Collections and tags have IDs and display names. The typed registry drives labels, icons, controls, and card layouts. An ItemRepository adapter serves the seed data and supports list, search, save, and favorite operations. Keep demo writes scoped to the browser so opening the demo does not share edits across visitors. Future Supabase work will add auth, owner-scoped tables and Row Level Security, then search with `pg_trgm`.

## Design tokens

Expose semantic CSS variables in Tailwind and the shadcn primitives. Use dark as the default. Load Inter and JetBrains Mono with next/font. Current spacing is 4, 8, 12, 16, 20, 24, 32, 40, 48, and 64 px. Corner radii are 8, 12, 16, 20, and pill. Card shadow is 0 10px 30px -8px at 20% opacity, and focus glow is 0 0 18px 2px at 27% opacity. The eight local text styles are Inter Display 40/48 at 600, Heading 28/36 at 600, Section 20/28 at 600, Body 14/22 at 400, Body Strong 14/22 at 500, Small 12/18 at 400, Label 11/16 at 600, and JetBrains Mono Code 13/20 at 400. Verify readable contrast in both modes.

<details>
<summary>Figma variable inventory</summary>

**Command Vault · Color**

- `bg/canvas` = `#0b0f14`
- `bg/sidebar` = `#0e131b`
- `bg/surface` = `#121a24`
- `bg/raised` = `#172131`
- `bg/input` = `#111b29`
- `bg/accent` = `#2d76f5`
- `bg/accent-soft` = `#182b4b`
- `text/primary` = `#f1f5fb`
- `text/secondary` = `#a8b5c8`
- `text/muted` = `#718198`
- `text/accent` = `#73a8ff`
- `border/default` = `#263244`
- `border/strong` = `#3b5274`
- `tag/git` = `#21382f`
- `tag/docker` = `#1b3450`
- `tag/kubernetes` = `#2a2d50`

**Command Vault · Spacing**

- `spacing/xs` = `4`
- `spacing/sm` = `8`
- `spacing/md` = `12`
- `spacing/base` = `16`
- `spacing/lg` = `24`
- `spacing/xl` = `32`
- `spacing/2xl` = `48`

**Command Vault · Radius**

- `radius/sm` = `6`
- `radius/md` = `10`
- `radius/lg` = `14`
- `radius/xl` = `18`
- `radius/pill` = `999`

**Command Vault · Typography**

- `font/sans` = `Inter`
- `font/mono` = `JetBrains Mono`

**Stash · Primitive Color**

- `dark/canvas` = `#090d15`
- `dark/sidebar` = `#0d1420`
- `dark/surface` = `#121b2a`
- `dark/raised` = `#1a2638`
- `dark/input` = `#101a2a`
- `dark/accent` = `#5b8cff`
- `dark/accentSoft` = `#1d3155`
- `dark/text` = `#f4f7fc`
- `dark/secondary` = `#aab8cc`
- `dark/muted` = `#76869c`
- `dark/border` = `#27364c`
- `dark/focus` = `#7aa5ff`
- `light/canvas` = `#f7f9fc`
- `light/sidebar` = `#ffffff`
- `light/surface` = `#ffffff`
- `light/raised` = `#eef2f8`
- `light/input` = `#ffffff`
- `light/accent` = `#3d6ff2`
- `light/accentSoft` = `#e7eeff`
- `light/text` = `#152033`
- `light/secondary` = `#59697d`
- `light/muted` = `#8190a4`
- `light/border` = `#dce4ee`
- `light/focus` = `#4a7bf5`

**Stash · Semantic Color · Dark**

- `color/bg/canvas` = `→ 23:314`
- `color/bg/sidebar` = `→ 23:315`
- `color/bg/surface` = `→ 23:316`
- `color/bg/raised` = `→ 23:317`
- `color/bg/input` = `→ 23:318`
- `color/bg/accent` = `→ 23:319`
- `color/bg/accent-soft` = `→ 23:320`
- `color/text/primary` = `→ 23:321`
- `color/text/secondary` = `→ 23:322`
- `color/text/muted` = `→ 23:323`
- `color/text/accent` = `→ 23:319`
- `color/border/default` = `→ 23:324`
- `color/border/focus` = `→ 23:325`
- `color/focus/glow` = `→ 23:325`

**Stash · Spacing**

- `space/1` = `4`
- `space/2` = `8`
- `space/3` = `12`
- `space/4` = `16`
- `space/5` = `20`
- `space/6` = `24`
- `space/8` = `32`
- `space/10` = `40`
- `space/12` = `48`
- `space/16` = `64`

**Stash · Radius**

- `radius/sm` = `8`
- `radius/md` = `12`
- `radius/lg` = `16`
- `radius/xl` = `20`
- `radius/pill` = `999`

**Stash · Typography**

- `font/interface` = `Inter`
- `font/code` = `JetBrains Mono`
- `size/display` = `40`
- `size/heading` = `28`
- `size/section` = `20`
- `size/body` = `14`
- `size/small` = `12`
- `size/label` = `11`
- `size/code` = `13`

**Stash · Semantic Color · Light**

- `color/bg/canvas` = `→ 23:326`
- `color/bg/sidebar` = `→ 23:327`
- `color/bg/surface` = `→ 23:328`
- `color/bg/raised` = `→ 23:329`
- `color/bg/input` = `→ 23:330`
- `color/bg/accent` = `→ 23:331`
- `color/bg/accent-soft` = `→ 23:332`
- `color/text/primary` = `→ 23:333`
- `color/text/secondary` = `→ 23:334`
- `color/text/muted` = `→ 23:335`
- `color/text/accent` = `→ 23:331`
- `color/border/default` = `→ 23:336`
- `color/border/focus` = `→ 23:337`
- `color/focus/glow` = `→ 23:337`

</details>

## Verification and security

Run lint, strict typecheck, Vitest and Testing Library, Playwright with axe, and a production build before each phase commit once the scripts exist. Verify routes at 390, 768, 1024 and 1440 px in both themes, record screen captures, verify keyboard search, copying and form submission, and compare the production app with Figma. Complete with a clean install, npm audit, Lighthouse on landing and Home, and a production route walk-through.

Validate inputs and public environment settings with Zod. Render saved text as text, validate HTTP(S) link protocols, and set noreferrer and noopener on external links. Keep credentials out of the repo, use a deployment-compatible CSP and other hardening headers, and handle denied clipboard access. Keep auth and link previews local during the UI phase.
