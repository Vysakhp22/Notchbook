import { FALLBACK_COPY } from "@/lib/library-copy";
import { Fallback } from "@/components/app/fallback";

export default function NotFound() {
  return (
    <Fallback
      title={FALLBACK_COPY.pageMissing}
      description={FALLBACK_COPY.unavailablePage}
    />
  );
}
