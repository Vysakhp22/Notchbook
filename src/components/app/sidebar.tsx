import {
  ChevronDown,
  Clock3,
  Folder,
  Inbox,
  LayoutGrid,
  Settings,
  Star,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SignOutButton } from "@/components/auth/account-form";
import { ThemeToggle } from "@/components/theme";
import { Badge } from "@/components/ui/display";
import type { Collection, Tag } from "@/domain/schemas";
import { LABELS, ROUTES } from "@/lib/constants";
import { COLLECTION_COPY, LIBRARY_COPY } from "@/lib/library-copy";
import { cn } from "@/lib/utils";
import { AddItemButton } from "./add-item-button";
import { Logo } from "./branding";
import { CollectionDialog } from "./collection-dialog";

export type SidebarProps = {
  signedIn?: boolean;
  path: string;
  view?: string;
  collections: readonly Collection[];
  tags: readonly Tag[];
  collectionCounts?: ReadonlyMap<string, number>;
  unsortedCount?: number;
  onNavigate?: () => void;
};

const primaryTagCount = 4;

const workspaceLinks = [
  {
    href: ROUTES.app,
    label: LIBRARY_COPY.allItems,
    icon: LayoutGrid,
    view: undefined,
  },
  {
    href: ROUTES.favorites,
    label: LABELS.favorites,
    icon: Star,
    view: "favorites",
  },
  { href: ROUTES.recent, label: LABELS.recent, icon: Clock3, view: "recent" },
] as const;

function NavSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid min-w-0 gap-1">
      <div className="flex min-h-8 items-center justify-between gap-2 pl-3">
        <h2 className="text-label font-semibold tracking-wide text-muted uppercase">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  count,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  count?: number;
  onNavigate?: () => void;
}) {
  return (
    <Link
      prefetch={false}
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={count === undefined ? undefined : `${label} ${count}`}
      onNavigate={onNavigate}
      title={label}
      className="group flex min-h-10 min-w-0 items-start gap-3 rounded-sm border border-transparent px-3 py-2 font-medium text-secondary hover:bg-raised hover:text-foreground aria-[current=page]:border-link/25 aria-[current=page]:bg-accent-soft aria-[current=page]:text-foreground"
    >
      <Icon
        aria-hidden="true"
        className="mt-0.75 size-4 shrink-0 group-aria-[current=page]:text-link"
      />
      <span className="line-clamp-2 min-w-0 wrap-anywhere">{label}</span>
      {count !== undefined && (
        <span className="ml-auto shrink-0 text-small text-muted tabular-nums">
          {` ${count}`}
        </span>
      )}
    </Link>
  );
}

function SidebarAccount({
  signedIn,
  path,
  onNavigate,
}: Pick<SidebarProps, "signedIn" | "path" | "onNavigate">) {
  return (
    <footer className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-2 border-t border-border bg-surface/60 px-4 py-3">
      {signedIn ? (
        <details className="group min-w-0">
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-sm hover:bg-raised [&::-webkit-details-marker]:hidden">
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-raised text-secondary">
              <UserRound aria-hidden="true" className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">Account</span>
              <span className="block text-small text-muted">
                {LIBRARY_COPY.account}
              </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className="mr-1 size-4 shrink-0 text-muted group-open:rotate-180 motion-safe:transition-transform"
            />
          </summary>
          <div className="mt-2 grid gap-2">
            <NavLink
              href={ROUTES.settings}
              label="Settings"
              icon={Settings}
              active={path === ROUTES.settings}
              onNavigate={onNavigate}
            />
            <SignOutButton />
          </div>
        </details>
      ) : (
        <div />
      )}
      <ThemeToggle />
    </footer>
  );
}

export function Sidebar({
  signedIn,
  path,
  view,
  collections,
  tags,
  collectionCounts,
  unsortedCount,
  onNavigate,
}: SidebarProps) {
  const primaryTags = tags.slice(0, primaryTagCount);
  const additionalTags = tags.slice(primaryTagCount);
  const tagLink = (tag: Tag) => {
    const href = ROUTES.tag(tag.id);
    const active = path === href;

    return (
      <Link
        key={tag.id}
        prefetch={false}
        href={href}
        aria-current={active ? "page" : undefined}
        onNavigate={onNavigate}
        className="max-w-full rounded-full"
      >
        <Badge
          className={cn(
            "min-h-7 max-w-full px-2.5 py-0.5 wrap-anywhere hover:bg-raised",
            active && "border-link/40 bg-accent-soft text-link",
          )}
        >
          {tag.name}
        </Badge>
      </Link>
    );
  };

  return (
    <aside className="flex h-full flex-col overflow-y-auto">
      <div className="grid shrink-0 gap-5 px-4 pt-5 pb-3">
        <Logo href={ROUTES.app} onNavigate={onNavigate} />
        <AddItemButton onNavigate={onNavigate} />
      </div>
      <nav
        aria-label={LIBRARY_COPY.workspace}
        className="grid min-h-24 flex-1 content-start gap-4 overflow-y-auto px-4 pt-1 pb-4"
      >
        <NavSection title={LIBRARY_COPY.workspace}>
          {workspaceLinks.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={path === ROUTES.app && item.view === view}
              onNavigate={onNavigate}
            />
          ))}
          <NavLink
            href={ROUTES.unsorted}
            label={COLLECTION_COPY.unsorted}
            icon={Inbox}
            active={path === ROUTES.unsorted}
            count={unsortedCount}
            onNavigate={onNavigate}
          />
        </NavSection>
        <NavSection
          title={LIBRARY_COPY.collections}
          action={signedIn && <CollectionDialog iconOnly />}
        >
          {!collections.length && (
            <p className="px-3 py-1 text-small text-muted">
              {COLLECTION_COPY.noneYet}
            </p>
          )}
          {collections.map((collection) => {
            const href = ROUTES.collection(collection.id);
            return (
              <NavLink
                key={collection.id}
                href={href}
                label={collection.name}
                icon={Folder}
                active={path === href}
                count={
                  collectionCounts && (collectionCounts.get(collection.id) ?? 0)
                }
                onNavigate={onNavigate}
              />
            );
          })}
        </NavSection>
        <NavSection title={LIBRARY_COPY.tags}>
          {!tags.length && (
            <p className="px-3 py-1 text-small text-muted">No tags yet</p>
          )}
          {primaryTags.length > 0 && (
            <div className="flex flex-wrap gap-2 px-3">
              {primaryTags.map(tagLink)}
            </div>
          )}
          {additionalTags.length > 0 && (
            <details
              className="group text-small"
              open={additionalTags.some((tag) => path === ROUTES.tag(tag.id))}
            >
              <summary className="flex min-h-8 w-fit cursor-pointer list-none items-center gap-2 rounded-sm px-3 text-secondary hover:bg-raised hover:text-foreground [&::-webkit-details-marker]:hidden">
                <ChevronDown
                  aria-hidden="true"
                  className="size-3 shrink-0 group-open:rotate-180 motion-safe:transition-transform"
                />
                {LIBRARY_COPY.moreTags}
              </summary>
              <div className="mt-1 flex flex-wrap gap-2 px-3">
                {additionalTags.map(tagLink)}
              </div>
            </details>
          )}
        </NavSection>
      </nav>
      <SidebarAccount signedIn={signedIn} path={path} onNavigate={onNavigate} />
    </aside>
  );
}
