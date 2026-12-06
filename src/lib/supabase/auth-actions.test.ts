import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { submitAuth } from "./auth-actions";

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  signUp: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`Redirect to ${path}`);
  },
}));
vi.mock("./config", () => ({ supabaseConfig: {} }));
vi.mock("./server", () => ({
  createSupabaseServerClient: async () => ({ auth }),
}));

beforeEach(() => vi.resetAllMocks());
afterEach(() => vi.unstubAllEnvs());

const credentials = {
  email: "reader@example.com",
  password: "a strong password",
};

it("validates input on the server before reaching Supabase", async () => {
  await expect(
    submitAuth("login", { ...credentials, email: "bad" }),
  ).resolves.toMatchObject({
    error: true,
  });
  expect(auth.signInWithPassword).not.toHaveBeenCalled();
});

it("routes successful password sign-ins into the library", async () => {
  auth.signInWithPassword.mockResolvedValue({ error: null });
  await expect(submitAuth("login", credentials)).resolves.toMatchObject({
    destination: "/app",
  });
  expect(auth.signInWithPassword).toHaveBeenCalledWith(credentials);
});

it("sends signup and password recovery emails to the configured live origin", async () => {
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://notchbook.example");
  auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
  auth.resetPasswordForEmail.mockResolvedValue({ error: { status: 404 } });

  await expect(submitAuth("signup", credentials)).resolves.toMatchObject({
    message: expect.stringContaining("confirmation link"),
  });
  await expect(
    submitAuth("forgot", { email: credentials.email }),
  ).resolves.toMatchObject({
    message: expect.stringContaining("If that email is registered"),
  });

  const [signupRequest] = auth.signUp.mock.calls[0];
  const [, recoveryRequest] = auth.resetPasswordForEmail.mock.calls[0];
  expect(signupRequest.options.emailRedirectTo).toBe(
    "https://notchbook.example/auth/callback/confirm",
  );
  expect(recoveryRequest.redirectTo).toBe(
    "https://notchbook.example/auth/callback/recover",
  );
});
