import { afterEach, beforeEach, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { readSiteConfig, readSupabaseConfig } from "./env";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", undefined);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", undefined);
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("VERCEL_BRANCH_URL", undefined);
});

afterEach(() => vi.unstubAllEnvs());

function stubSupabase() {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.example.com");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
}

it("builds locally without deployment config and omits localhost from the sitemap", () => {
  expect(readSiteConfig().origin).toBe("http://localhost:3000");
  expect(readSupabaseConfig()).toBeNull();
  expect(sitemap()).toEqual([]);
});

it("uses the configured production origin for URLs and publishes only the landing page", () => {
  stubSupabase();
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://notchbook.example/");
  expect(readSiteConfig().origin).toBe("https://notchbook.example");
  expect(sitemap()).toEqual([{ url: "https://notchbook.example/" }]);
  expect(robots().sitemap).toBe("https://notchbook.example/sitemap.xml");
});

it("uses Vercel's preview branch hostname and disables preview indexing", () => {
  stubSupabase();
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_BRANCH_URL", "notchbook-git-test-team.vercel.app");
  expect(readSiteConfig().origin).toBe(
    "https://notchbook-git-test-team.vercel.app",
  );
  expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
  expect(sitemap()).toEqual([]);
});

it("names missing or invalid environment settings without repeating their values", () => {
  vi.stubEnv("VERCEL_ENV", "production");
  expect(() => readSiteConfig()).toThrow("NEXT_PUBLIC_SITE_URL");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://localhost");
  expect(() => readSiteConfig()).toThrow("NEXT_PUBLIC_SITE_URL");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://notchbook.example");
  expect(() => readSiteConfig()).toThrow(
    "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  );
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.example.com");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "invalid-test-value");
  expect(() => readSupabaseConfig()).toThrow(
    /^Missing or invalid environment variables: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY\.$/,
  );
});
