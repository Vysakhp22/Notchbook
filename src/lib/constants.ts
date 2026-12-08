export const PRODUCT = {
  name: "Notchbook",
  tagline: "Find what you saved.",
  description:
    "A personal library for the commands, snippets, notes, links, and skills you use every day.",
} as const;

export const ROUTES = {
  landing: "/",
  login: "/login",
  signup: "/signup",
  forgot: "/forgot-password",
  reset: "/reset-password",
  authCallback: (flow: "confirm" | "recover") => `/auth/callback/${flow}`,
  app: "/app",
  newItem: "/app/items/new",
  settings: "/app/settings",
  favorites: "/app?view=favorites",
  recent: "/app?view=recent",
  unsorted: "/app/unsorted",
  edit: (id: string) => `/app/items/${encodeURIComponent(id)}/edit`,
  collection: (id: string) => `/app/collections/${encodeURIComponent(id)}`,
  tag: (tag: string) => `/app/tags/${encodeURIComponent(tag)}`,
} as const;

export const LIMITS = {
  title: 120,
  description: 350,
  body: 20_000,
  url: 2048,
  language: 40,
  tag: 32,
  tags: 12,
  searchResults: 5,
  passwordMin: 8,
  passwordMax: 128,
} as const;

export const LABELS = {
  all: "All",
  add: "Add item",
  cancel: "Cancel",
  close: "Close",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  favorites: "Favorites",
  recent: "Recently used",
  search: "Search Notchbook",
  searchPrompt: "Search commands, snippets, notes, links, and skills...",
  savedSearch: "Search your saved items...",
  keyboard: "Ctrl K",
  viewAll: "View all",
} as const;
