import { z } from "@/lib/validation";
import { LIMITS, ROUTES } from "@/lib/constants";

const email = z.string().trim().pipe(z.email("Enter a valid email address."));
const password = z
  .string()
  .min(LIMITS.passwordMin, `Use at least ${LIMITS.passwordMin} characters.`)
  .max(LIMITS.passwordMax);

function authSchema(requiresPassword: boolean) {
  return z
    .object({ email, password: z.string().optional() })
    .transform((data, context) => {
      if (!requiresPassword) return { email: data.email };
      const result = password.safeParse(data.password ?? "");
      if (result.success) return { email: data.email, password: result.data };
      context.addIssue({
        code: "custom",
        path: ["password"],
        message: result.error.issues[0].message,
      });
      return z.NEVER;
    });
}

export type AuthMode = "login" | "signup" | "forgot";
export const authSettings = {
  login: {
    eyebrow: "Welcome to Notchbook",
    title: "Log in",
    description: "Your workspace, ready when you are.",
    action: "Log in",
    alternateText: "New to Notchbook?",
    alternateLabel: "Sign up",
    alternateHref: ROUTES.signup,
    feedback:
      "Your form is valid. Log in will be available when authentication is connected.",
    schema: authSchema(true),
  },
  signup: {
    eyebrow: "A library of your own",
    title: "Sign up",
    description: "Create a home for everything you want to find again.",
    action: "Create account",
    alternateText: "Already have an account?",
    alternateLabel: "Log in",
    alternateHref: ROUTES.login,
    feedback:
      "Your form is valid. Account creation will be available when authentication is connected.",
    schema: authSchema(true),
  },
  forgot: {
    eyebrow: "Get back to your library",
    title: "Forgot password",
    description: "Enter the email address for your workspace.",
    action: "Send reset link",
    alternateText: "Remember your password?",
    alternateLabel: "Log in",
    alternateHref: ROUTES.login,
    feedback:
      "Your form is valid. Reset emails will be available when authentication is connected.",
    schema: authSchema(false),
  },
} as const;
