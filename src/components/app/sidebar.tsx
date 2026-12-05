import Link from "next/link";
import type { ReactNode } from "react";
import type { Collection, Tag } from "@/domain/schemas";
import { LABELS, ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/display";
import { ThemeToggle } from "@/components/theme";
import { Logo } from "./branding";

export type SidebarProps = {
  path: string;
  view?: string;
  collections: readonly Collection[];
  tags: readonly Tag[];
  onNavigate?: () => void;
};

const nav = [
  { href: ROUTES.app, text: "All items", view: undefined },
  { href: ROUTES.favorites, text: LABELS.favorites, view: "favorites" },
  { href: ROUTES.recent, text: LABELS.recent, view: "recent" },
] as const;

function NavSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1">
      <h2 className="text-label font-medium text-muted uppercase">{title}</h2>
      {children}
    </div>
  );
}

export function TagChip({
  tag,
  active,
  onNavigate,
}: {
  tag: Tag;
  active?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      prefetch={false}
      href={ROUTES.tag(tag.id)}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className="max-w-full rounded-full"
    >
      <Badge
        className={cn(
          "max-w-full wrap-anywhere hover:bg-raised",
          active && "border-ring bg-accent-soft text-link",
        )}
      >
        {tag.name}
      </Badge>
    </Link>
  );
}

export function Sidebar({
  path,
  view,
  collections,
  tags,
  onNavigate,
}: SidebarProps) {
  const navItem = (href: string, text: string, active: boolean) => (
    <Link
      key={href}
      prefetch={false}
      href={href}
      aria-current={active ? "page" : undefined}
      className="flex min-h-10 items-center rounded-sm px-3 text-secondary hover:bg-raised hover:text-foreground aria-[current=page]:bg-accent-soft aria-[current=page]:text-foreground"
      onClick={onNavigate}
    >
      {text}
    </Link>
  );

  return (
    <aside className="grid content-start gap-8 px-6 py-8">
      <Logo href={ROUTES.app} />
      <nav aria-label="Workspace" className="grid gap-8">
        <NavSection title="Workspace">
          {nav.map((item) =>
            navItem(
              item.href,
              item.text,
              path === ROUTES.app && item.view === view,
            ),
          )}
        </NavSection>
        <NavSection title="Collections">
          {collections.map((collection) =>
            navItem(
              ROUTES.collection(collection.id),
              collection.name,
              path === ROUTES.collection(collection.id),
            ),
          )}
        </NavSection>
        <NavSection title="Tags">
          <div className="mt-1 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <TagChip
                key={tag.id}
                tag={tag}
                active={path === ROUTES.tag(tag.id)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </NavSection>
      </nav>
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-small text-secondary">Demo workspace</p>
          <p className="text-label text-muted">Stored in this browser</p>
        </div>
        <ThemeToggle />
      </div>
    </aside>
  );
}
