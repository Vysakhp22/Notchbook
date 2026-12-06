export function getDevEnvironment() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const allowedUrl = process.env.E2E_SUPABASE_DEV_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const accounts = [
    {
      email: process.env.E2E_USER_EMAIL,
      password: process.env.E2E_USER_PASSWORD,
    },
    {
      email: process.env.E2E_USER_B_EMAIL,
      password: process.env.E2E_USER_B_PASSWORD,
    },
  ];

  if (
    !url ||
    !allowedUrl ||
    new URL(url).origin !== new URL(allowedUrl).origin
  ) {
    throw new Error(
      "E2E_SUPABASE_DEV_URL must match the configured dedicated DEV project.",
    );
  }
  if (!key?.startsWith("sb_publishable_"))
    throw new Error("A publishable key is required.");
  if (
    !accounts.every(({ email, password }) => email && password) ||
    accounts[0].email?.toLowerCase() === accounts[1].email?.toLowerCase()
  ) {
    throw new Error("Configure two distinct E2E accounts in .env.local.");
  }

  return {
    url,
    key,
    accounts: accounts.map(({ email, password }) => ({
      email: email ?? "",
      password: password ?? "",
    })),
  };
}
