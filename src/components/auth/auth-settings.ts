import { z } from "@/lib/validation";
import { LIMITS, ROUTES } from "@/lib/constants";

const email = z.string().trim().pipe(z.email("Enter a valid email address."));
const password = z
  .string()
  .min(LIMITS.passwordMin, `Use at least ${LIMITS.passwordMin} characters.`)
  .max(LIMITS.passwordMax);

export type AuthMode = "login" | "signup" | "forgot" | "reset";

function authSchema(mode: AuthMode) {
  return z
    .object({ email: z.string().optional(), password: z.string().optional() })
    .transform((values, context) => {
      const address = email.safeParse(values.email ?? "");
      const passphrase = password.safeParse(values.password ?? "");
      if (mode !== "reset" && !address.success) {
        context.addIssue({
          code: "custom",
          path: ["email"],
          message: address.error.issues[0].message,
        });
      }
      if (mode !== "forgot" && !passphrase.success) {
        context.addIssue({
          code: "custom",
          path: ["password"],
          message: passphrase.error.issues[0].message,
        });
      }
      return {
        ...(mode !== "reset" && address.success ? { email: address.data } : {}),
        ...(mode !== "forgot" && passphrase.success
          ? { password: passphrase.data }
          : {}),
      };
    });
}

export const authSettings = {
  reset: {
    eyebrow: "Account recovery",
    title: "Reset password",
    description: "Choose a new password for your Notchbook account.",
    action: "Update password",
    alternateText: "Need another link?",
    alternateLabel: "Request a reset",
    alternateHref: ROUTES.forgot,
    feedback: "",
    schema: authSchema("reset"),
  },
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
    schema: authSchema("login"),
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
    schema: authSchema("signup"),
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
    schema: authSchema("forgot"),
  },
} as const;
