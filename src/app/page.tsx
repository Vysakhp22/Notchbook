import { ThemeToggle } from "@/components/theme";

export default function LandingPage() {
  return (
    <main className="mx-auto max-w-content-width p-6">
      <h1 className="text-display font-semibold">Notchbook</h1>
      <p>Find what you saved.</p>
      <ThemeToggle />
    </main>
  );
}
