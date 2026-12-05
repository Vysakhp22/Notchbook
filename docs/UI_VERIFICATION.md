# UI verification

## Production browser coverage

The final check passed lint, strict type checking, 16 unit and component tests, the production build, and 122 Playwright tests. The browser matrix captured 136 screenshots.

The Playwright matrix opens the landing page, all three auth screens, Home, add and edit item, collection, tag, and the 404 at 390, 768, 1024, and 1440 px in dark and light mode. It also exercises all five add form layouts, filled and empty search, and the empty library. Each case checks viewport overflow and runs axe. The route cases record browser errors. Screenshots are saved to `test-results/`.

Separate flows exercise Ctrl/⌘+K, arrow navigation and Enter, Escape and focus return, clipboard access, favorites, keyboard form submission, edits across reloads, and local auth validation. The loading and retryable error components are covered in component tests. A missing browser-local item or tag shows an unavailable state because browser storage is resolved after the server has responded. Unknown routes return HTTP 404.

The clean-install check uses `npm ci`, `npm audit`, and a production build with a deployment origin configured. The audit reported zero vulnerabilities. Auth inputs remain disabled before hydration, and the production header tests check CSP, referrer policy, permission policy, and MIME sniffing protection.

## Figma comparison

Compared against the seven available screenshots from the current Figma App page. The screenshot exports covered desktop Home in both themes, mobile Home, desktop search, the link form, login, and landing.

| Reference                | Comparison and adjustments                                                                                                                                                                                                                                                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home, desktop and mobile | Matched the main regions, card layout, typography scale, and theme colors. Adjusted card widths, mobile spacing, and desktop code rows after comparison. Added the mobile drawer trigger, accessible favorite controls, theme toggle, and a disclosure for additional tags. Replaced synced-account text with demo storage status. |
| Desktop search           | Matched the centered dialog, canvas overlay, filters, and result rows. Increased row spacing after comparison. Empty results announce their status outside the listbox.                                                                                                                                                            |
| Desktop add link         | Matched the centered card, URL-first layout, preview, and footer actions. Focus and preview labeling reflect the interactive form.                                                                                                                                                                                                 |
| Desktop login            | Matched the brand rail, centered form, and social buttons. The theme toggle and demo validation feedback are extra controls.                                                                                                                                                                                                       |
| Desktop landing          | Matched the two-column hero, preview, feature row, and CTA. The requested CC0 artwork takes the place of the reference's feature numbers. Navigation links lead to implemented destinations.                                                                                                                                       |

Throughout the UI, visible branding is Notchbook. Some muted and accent text colors were darkened or lightened to meet contrast. Skill cards indicate status. Resource counts were left out because the brief does not define a resource model. Edit, collection, tag, and route fallbacks reuse the current design system because the Figma file has no dedicated frames for them.

The Figma Starter-plan call limit blocked further image exports. Other documented Figma frames were available in the inventory, but visual comparison against their originals remains unverified.

## Lighthouse

Lighthouse 12.8.2 ran with mobile throttling against `next start`.

| Page    | Performance | Accessibility | Best Practices | SEO |
| ------- | ----------- | ------------- | -------------- | --- |
| Landing | 93          | 100           | 100            | 100 |
| Home    | 92          | 100           | 100            | 63  |

Home uses `noindex` on purpose. Lighthouse's CSP and browser inspector audits passed after enabling script nonces and disabling Zod's optional dynamic evaluation.
