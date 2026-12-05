import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/app/branding";
import { Features } from "@/components/landing/features";
import { ProductPreview } from "@/components/landing/product-preview";
import { ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { PRODUCT, ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: `${PRODUCT.name} | ${PRODUCT.tagline}` },
  alternates: { canonical: ROUTES.landing },
  openGraph: {
    type: "website",
    title: PRODUCT.name,
    siteName: PRODUCT.name,
    description: PRODUCT.description,
    url: ROUTES.landing,
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: PRODUCT.name,
    description: PRODUCT.description,
    images: ["/opengraph-image"],
  },
};

const links = {
  product: "#how-it-works",
  useCases: "#use-cases",
  start: "#get-started",
} as const;
const navLink =
  "rounded-sm py-2 text-small text-secondary hover:text-foreground";

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-landing-width px-6 sm:px-10 lg:px-16">
      <header className="flex flex-wrap items-center justify-between gap-3 py-6 sm:py-8">
        <Logo />
        <nav
          aria-label="Product"
          className="order-last flex w-full flex-wrap gap-x-6 gap-y-1 md:order-none md:w-auto"
        >
          <a className={navLink} href={links.product}>
            How it works
          </a>
          <a className={navLink} href={links.useCases}>
            Use cases
          </a>
        </nav>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <ThemeToggle />
          <Link className={navLink} href={ROUTES.login}>
            Sign in
          </Link>
          <Button asChild className="hidden sm:inline-flex">
            <Link href={ROUTES.signup}>Get started free</Link>
          </Button>
        </div>
      </header>
      <main className="grid min-w-0 gap-7">
        <section
          id="how-it-works"
          className="grid scroll-mt-6 items-center gap-6 lg:grid-cols-2"
        >
          <div className="grid min-w-0 gap-5">
            <p className="text-label font-semibold text-link uppercase">
              A faster way back to flow
            </p>
            <h1 className="text-heading font-semibold sm:text-display">
              Find it before
              <br className="hidden sm:block" /> your flow breaks.
            </h1>
            <p className="max-w-field-width text-secondary">
              One home for the commands, snippets, notes, links, and skills you
              reach for every day.
            </p>
            <div className="mt-1 flex flex-wrap gap-3">
              <Button asChild>
                <Link href={ROUTES.signup}>Start free</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href={ROUTES.app}>Explore the product</Link>
              </Button>
            </div>
          </div>
          <ProductPreview />
        </section>
        <Features />
        <section
          id="get-started"
          className="flex scroll-mt-6 flex-wrap items-center justify-between gap-4 rounded-xl bg-primary px-6 py-7 text-primary-foreground sm:px-10"
        >
          <div className="grid gap-1">
            <h2 className="text-section font-semibold">
              Make every useful thing findable.
            </h2>
            <p className="text-small">
              Start your free Notchbook workspace today.
            </p>
          </div>
          <Button
            asChild
            className="bg-background text-foreground hover:bg-raised"
          >
            <Link href={ROUTES.signup}>Create your account</Link>
          </Button>
        </section>
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-4 py-8">
        <Link
          href={ROUTES.landing}
          className="rounded-sm text-section font-semibold"
        >
          {PRODUCT.name}
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
          <a className={navLink} href={links.useCases}>
            Product
          </a>
          <Link className={navLink} href={ROUTES.app}>
            Demo library
          </Link>
        </nav>
        <p className="text-small text-muted">
          © {new Date().getUTCFullYear()} {PRODUCT.name}
        </p>
      </footer>
    </div>
  );
}
