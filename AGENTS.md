# Notchbook contributor instructions

- Use Notchbook and the tagline “Find what you saved.” Implement from the current Figma App page. Use semantic tokens for colors, typography, spacing, radii, and interaction states. Preserve dark and light modes and accessible responsive layouts.
- Use npm and the pinned Node version. Use the App Router, strict TypeScript, Tailwind, shadcn/ui, cmdk, next-themes, React Hook Form, Zod, Vitest, Testing Library, Playwright and axe. Explain any new dependency.
- Write small, focused files and functions with meaningful names and typed props. Reuse shared code. Avoid explicit any, dead or commented-out code, magic values, and duplicate logic. Keep route pages as Server Components and add client boundaries only for interaction.
- Keep item type metadata in one registry and access data through ItemRepository. Keep demo data local and replaceable. Implement Supabase auth, storage, and search in the corresponding later phase.
- Use semantic HTML, associated labels, keyboard support, visible focus, readable contrast, and accessible names. Respect reduced motion and use next/font and next/image where applicable.
- Validate inputs with Zod. Allow only HTTP(S) user links, set noopener noreferrer on external links, and render user text as plain text. Avoid dangerouslySetInnerHTML, handle clipboard failures, keep runtime secrets out of Git, and maintain the security headers and public environment docs.
- Verify touched behavior with unit or component tests and Playwright. Cover every route at 390, 768, 1024 and 1440 px, both themes, keyboard flows, overflow, console errors, and axe. Compare screenshots against Figma and disclose differences.
- For the initial UI implementation use feat/ui-implementation. Make small Conventional Commits after lint, typecheck, tests and build pass. Push each completed phase. Run npm audit and the complete production verification before handoff.
