import type { Metadata } from "next";
import { Home } from "@/components/app/home";

export const metadata: Metadata = { title: "Library" };

export default async function AppHome({ searchParams }: PageProps<"/app">) {
  const { view } = await searchParams;
  return (
    <Home view={view === "favorites" || view === "recent" ? view : undefined} />
  );
}
