import { FALLBACK_COPY } from "@/lib/library-copy";
import { Skeleton } from "@/components/ui/display";

export default function LoadingLibrary() {
  return (
    <main
      aria-busy="true"
      className="mx-auto grid max-w-content-width gap-6 p-6 lg:p-12"
    >
      <p role="status" className="sr-only">
        {FALLBACK_COPY.libraryLoading}
      </p>
      <Skeleton className="h-10 w-56 max-w-full" />
      <Skeleton className="h-18 w-full" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-card-height" />
        <Skeleton className="h-card-height" />
      </div>
    </main>
  );
}
