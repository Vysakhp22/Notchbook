import { FALLBACK_COPY } from "@/lib/library-copy";
import { Skeleton } from "@/components/ui/display";

export default function LoadingItem() {
  return (
    <main className="grid min-h-dvh place-items-center p-6" aria-busy="true">
      <div className="grid w-full max-w-form-width gap-5 rounded-xl border border-border bg-surface p-8">
        <p className="sr-only" role="status">
          {FALLBACK_COPY.formLoading}
        </p>
        <Skeleton className="h-10 w-48 max-w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-11 w-28 max-w-full justify-self-end" />
      </div>
    </main>
  );
}
