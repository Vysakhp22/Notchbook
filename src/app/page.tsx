import { LANDING_COPY } from "@/lib/marketing-copy";
import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/app/branding";
import { Features } from "@/components/landing/features";
import { ProductPreview } from "@/components/landing/product-preview";
import { ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { PRODUCT, ROUTES } from "@/lib/constants";
import { readSiteConfig } from "@/lib/env";

const { indexable } = readSiteConfig();

export const metadata: Metadata = {
  title: { absolute: `${PRODUCT.name} | ${PRODUCT.tagline}` },
  alternates: { canonical: ROUTES.landing },
  robots: { index: indexable, follow: indexable },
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
} as const;
const navLink =
  "rounded-sm py-2 text-small text-secondary hover:text-foreground";

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-landing-width px-6 sm:px-10 lg:px-16">
      <header className="flex flex-wrap items-center justify-between gap-3 py-6 sm:py-8">
        <Logo />
        <nav
          aria-label={LANDING_COPY.product}
          className="order-last flex w-full flex-wrap gap-x-6 gap-y-1 md:order-none md:w-auto"
        >
          <a className={navLink} href={links.product}>
            {LANDING_COPY.howItWorks}
          </a>
          <a className={navLink} href={links.useCases}>
            {LANDING_COPY.useCases}
          </a>
        </nav>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <ThemeToggle />
          <Link className={navLink} href={ROUTES.login}>
            {LANDING_COPY.signIn}
          </Link>
          <Button asChild className="hidden sm:inline-flex">
            <Link href={ROUTES.signup}>{LANDING_COPY.getStarted}</Link>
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
              {LANDING_COPY.eyebrow}
            </p>
            <h1 className="text-heading font-semibold sm:text-display">
              {LANDING_COPY.heroStart}
              <br className="hidden sm:block" /> {LANDING_COPY.heroEnd}
            </h1>
            <p className="max-w-field-width text-secondary">
              {LANDING_COPY.heroDescription}
            </p>
            <div className="mt-1 flex flex-wrap gap-3">
              <Button asChild>
                <Link href={ROUTES.signup}>{LANDING_COPY.startFree}</Link>
              </Button>
              <Button asChild variant="secondary" className="text-foreground">
                <Link href={ROUTES.app}>{LANDING_COPY.explore}</Link>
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
              {LANDING_COPY.callToAction}
            </h2>
            <p className="text-small">{LANDING_COPY.callToActionDescription}</p>
          </div>
          <Button
            asChild
            className="bg-background text-foreground hover:bg-raised"
          >
            <Link href={ROUTES.signup}>{LANDING_COPY.createAccount}</Link>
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
        <nav
          aria-label={LANDING_COPY.footer}
          className="flex flex-wrap items-center gap-6"
        >
          <a className={navLink} href={links.useCases}>
            {LANDING_COPY.product}
          </a>
          <Link className={navLink} href={ROUTES.app}>
            {LANDING_COPY.library}
          </Link>
        </nav>
        <p className="text-small text-muted">
          © {new Date().getUTCFullYear()} {PRODUCT.name}
        </p>
      </footer>
    </div>
  );
}
