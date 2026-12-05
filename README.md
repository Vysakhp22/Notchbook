# Notchbook

**Find what you saved.**

Notchbook is a searchable personal library for developers. Keep commands, code snippets, notes, links, GitHub repos, and learning resources together, then find what you need in seconds.

> Status: planning. The [app design](https://www.figma.com/design/x91hPETlMV6FU1fcY1brLk) is complete; this repository currently contains documentation only.

## Why Notchbook?

Developers save useful things everywhere: old chats, bookmarks, random text files, and shell history. Notchbook aims to put them in one place with one fast search box.

## Planned content types

| Type     | Examples                                                          |
| -------- | ----------------------------------------------------------------- |
| Commands | `docker compose up -d --build` with a one-click Copy button       |
| Snippets | Code with a language label                                        |
| Notes    | Checklists, ideas, short write-ups                                |
| Links    | Articles, docs, videos, and GitHub repos                          |
| Skills   | Things you want to learn, with a status: To learn, Learning, Done |

## Planned features

- Fast search that updates as you type
- `⌘ K` on macOS or `Ctrl K` on Windows and Linux opens search from anywhere
- Collections and tags to stay organized
- One-click copy for commands and code
- Favorites and recently used items
- Private by default: each user sees only their own items
- Dark and light mode

## Planned tech stack

- Next.js and TypeScript
- Tailwind CSS and shadcn/ui
- Supabase (login and PostgreSQL database)
- PostgreSQL full-text search, with `pg_trgm` considered for partial and fuzzy matches

## Development setup

Setup instructions will be added when the app scaffold is in place.

## Roadmap

- [x] Design in Figma
- [ ] App screens with dummy data
- [ ] Login and sign up
- [ ] Save, edit, and delete items
- [ ] Search, tags, and collections
- [ ] Link previews and GitHub repo cards
- [ ] Browser extension to save the current page
- [ ] Command line tool

## Contributing

The project is in planning. Ideas and suggestions are welcome. Please open an issue to start a conversation.
