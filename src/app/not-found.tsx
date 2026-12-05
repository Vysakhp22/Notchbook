import { Fallback } from "@/components/app/fallback";

export default function NotFound() {
  return (
    <Fallback
      title="Page not found"
      description="This page may have moved or the address may have changed."
    />
  );
}
