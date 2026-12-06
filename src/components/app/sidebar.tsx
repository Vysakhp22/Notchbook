import { SignOutButton } from "@/components/auth/account-form";
import { CollectionDialog } from "./collection-dialog";
import { LIBRARY_COPY } from "@/lib/library-copy";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Collection, Tag } from "@/domain/schemas";
import { LABELS, ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/display";
import { ThemeToggle } from "@/components/theme";
import { Logo } from "./branding";

export type SidebarProps = {
  signedIn?: boolean;
  path: string;
  view?: string;
  collections: readonly Collection[];
  tags: readonly Tag[];
  onNavigate?: () => void;
};

const primaryTagCount = 4;

const nav = [
  { href: ROUTES.app, text: LIBRARY_COPY.allItems, view: undefined },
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
  signedIn,
  path,
  view,
  collections,
  tags,
  onNavigate,
}: SidebarProps) {
  const [primaryTags, additionalTags] = [
    tags.slice(0, primaryTagCount),
    tags.slice(primaryTagCount),
  ];
  const tagLink = (tag: Tag) => (
    <TagChip
      key={tag.id}
      tag={tag}
      active={path === ROUTES.tag(tag.id)}
      onNavigate={onNavigate}
    />
  );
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
      <nav aria-label={LIBRARY_COPY.workspace} className="grid gap-8">
        <NavSection title={LIBRARY_COPY.workspace}>
          {nav.map((item) =>
            navItem(
              item.href,
              item.text,
              path === ROUTES.app && item.view === view,
            ),
          )}
        </NavSection>
        <NavSection title={LIBRARY_COPY.collections}>
          {signedIn && <CollectionDialog />}
          {!collections.length && (
            <p className="py-1 text-small text-muted">No collections yet</p>
          )}
          {collections.map((collection) =>
            navItem(
              ROUTES.collection(collection.id),
              collection.name,
              path === ROUTES.collection(collection.id),
            ),
          )}
        </NavSection>
        <NavSection title={LIBRARY_COPY.tags}>
          {!tags.length && (
            <p className="py-1 text-small text-muted">No tags yet</p>
          )}
          <div className="mt-1 flex max-w-40 flex-wrap gap-2">
            {primaryTags.map(tagLink)}
          </div>
          {additionalTags.length > 0 && (
            <details
              className="text-small"
              open={additionalTags.some((tag) => path === ROUTES.tag(tag.id))}
            >
              <summary className="w-fit cursor-pointer rounded-sm py-1 text-secondary hover:text-foreground">
                {LIBRARY_COPY.moreTags}
              </summary>
              <div className="mt-2 flex flex-wrap gap-2">
                {additionalTags.map(tagLink)}
              </div>
            </details>
          )}
        </NavSection>
      </nav>
      <div className="flex items-center justify-between gap-2">
        <div>
          {signedIn && (
            <details className="text-body">
              <summary className="cursor-pointer rounded-sm">Account</summary>
              <div className="mt-2 grid gap-2">
                <Link
                  href={ROUTES.settings}
                  onClick={onNavigate}
                  className="text-link underline underline-offset-4"
                >
                  Settings
                </Link>
                <SignOutButton />
              </div>
            </details>
          )}
        </div>
        <ThemeToggle />
      </div>
    </aside>
  );
}
