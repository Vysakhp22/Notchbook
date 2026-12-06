import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET } from "./route";

const { exchangeCodeForSession } = vi.hoisted(() => ({
  exchangeCodeForSession: vi.fn(),
}));

vi.mock("@/lib/supabase/config", () => ({ supabaseConfig: {} }));
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    auth: { exchangeCodeForSession },
  }),
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://notchbook.example");
});
afterEach(() => vi.unstubAllEnvs());

it.each([
  ["confirm", "/app"],
  ["recover", "/reset-password"],
])(
  "exchanges a %s code and redirects on the configured site",
  async (flow, path) => {
    exchangeCodeForSession.mockResolvedValue({ error: null });

    const request = new NextRequest(
      `https://alternate.example/auth/callback/${flow}?code=example-code`,
    );
    const response = await GET(request, { params: Promise.resolve({ flow }) });

    expect(exchangeCodeForSession).toHaveBeenCalledWith("example-code");
    expect(response.headers.get("location")).toBe(
      `https://notchbook.example${path}`,
    );
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  },
);
