import { PRODUCT } from "./constants";

export const LANDING_COPY = {
  product: "Product",
  footer: "Footer",
  howItWorks: "How it works",
  useCases: "Use cases",
  signIn: "Sign in",
  getStarted: "Get started free",
  eyebrow: "A faster way back to flow",
  heroStart: "Find it before",
  heroEnd: "your flow breaks.",
  heroDescription:
    "One home for the commands, snippets, notes, links, and skills you reach for every day.",
  startFree: "Start free",
  explore: "Explore the product",
  features: "Everything you save, one search away.",
  callToAction: "Make every useful thing findable.",
  callToActionDescription: `Start your free ${PRODUCT.name} workspace today.`,
  createAccount: "Create your account",
  demoLibrary: "Demo library",
  preview: "Product preview",
  previewResults: "Preview results",
  previewPlaceholder: "Search deploy, docker, release...",
  previewEmpty: "No matching sample items.",
  socialDescription: "Commands, snippets, notes, links, and skills.",
} as const;

export const AUTH_COPY = {
  railEyebrow: "The fast way back to knowing",
  railTitle: "Everything worth saving. One search away.",
  railDescription:
    "Commands, code, notes, links, and skills organized for the moment you need them.",
  proofLabel: "In your library",
  proofTitle: "Search “deploy” and keep moving.",
  proofCommand: "kubectl rollout status deployment/api",
  email: "Email",
  emailPlaceholder: "you@example.com",
  password: "Password",
  createPassword: "Create a password",
  enterPassword: "Enter your password",
  forgotPassword: "Forgot password?",
  socialHeading: "Or continue with",
  continueWith: "Continue with",
  authPending: "will be available when authentication is connected.",
} as const;
