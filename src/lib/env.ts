import { z } from "./validation";

const httpUrl = z.url({ protocol: /^https?$/ }).refine((value) => {
  const url = new URL(value);
  return !url.username && !url.password;
});

const siteOrigin = httpUrl.transform((value) => new URL(value).origin);
const hostedOrigin = siteOrigin.refine((value) => {
  const { protocol, hostname } = new URL(value);
  return protocol === "https:" && z.regexes.domain.test(hostname);
});
const publishableKey = z.string().regex(/^sb_publishable_[\w-]+$/);
const nodeEnvironment = z.enum(["development", "production", "test"]);
const vercelEnvironment = z.enum(["development", "preview", "production"]);

const supabaseSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: siteOrigin,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishableKey,
});

function readVariable<T>(
  name: string,
  value: string | undefined,
  schema: z.ZodType<T>,
) {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new Error(`Invalid environment variable: ${name}. Check its format.`);
  }
  return parsed.data;
}

type SupabaseConfig = { url: string; key: string };

export function readSupabaseConfig(required: true): SupabaseConfig;
export function readSupabaseConfig(required?: boolean): SupabaseConfig | null;
export function readSupabaseConfig(required = false): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key && !required) return null;

  const result = supabaseSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
  });
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join("."));
    throw new Error(
      `Missing or invalid environment variables: ${names.join(", ")}.`,
    );
  }
  return {
    url: result.data.NEXT_PUBLIC_SUPABASE_URL,
    key: result.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

export function isDevelopment() {
  return (
    readVariable(
      "NODE_ENV",
      process.env.NODE_ENV ?? "development",
      nodeEnvironment,
    ) === "development"
  );
}

// Used only by server routes and metadata. Vercel sets the system variables.
export function readSiteConfig() {
  const target = readVariable(
    "VERCEL_ENV",
    process.env.VERCEL_ENV,
    vercelEnvironment.optional(),
  );
  const hosted = target === "production" || target === "preview";
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL;
  let origin: string;

  if (target === "preview" && !configuredOrigin) {
    const branchHost = readVariable(
      "VERCEL_BRANCH_URL",
      process.env.VERCEL_BRANCH_URL,
      z.string().regex(z.regexes.domain),
    );
    origin = `https://${branchHost}`;
  } else {
    origin = readVariable(
      "NEXT_PUBLIC_SITE_URL",
      hosted ? configuredOrigin : configuredOrigin || "http://localhost:3000",
      hosted ? hostedOrigin : siteOrigin,
    );
  }

  if (hosted) readSupabaseConfig(true);

  return {
    origin,
    indexable: target !== "preview",
    hasCanonicalOrigin: Boolean(configuredOrigin) && target !== "preview",
  };
}
