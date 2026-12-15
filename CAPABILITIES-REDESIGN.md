# Capabilities redesign — 30 October 2026

## Scope

Only the Capabilities route uses the new enterprise presentation. Company, Home and other pages continue to use their existing renderers. Shared header, footer, chat, analytics, routes and language switcher were not edited. Existing six service categories and Scope → Build → Harden content are reused. New copy lives in the existing next-intl catalogs under CapabilitiesExperience (EN/LO/TH/VI/ZH).

Created: src/components/capabilities-enterprise.tsx, capabilities-enterprise.css, capabilities-motion.tsx; scripts/test-capabilities.mjs.
Changed: src/app/[locale]/capabilities/page.tsx; messages/en.json, lo.json, th.json, vi.json, zh-CN.json (new namespace only).

## Visual and content decisions

Restrained #101210 background, #1A1E19 cards, #76B900 accents; shared typography and content gutters. Short hero with primary Contact CTA and native services anchor. Replaced holographic hero with an accessible architecture diagram showing knowledge, AI coordination, human review and connected business workflow. Existing office people images were generated, so they are not presented as actual employees. No verified project evidence was found: existing case examples are illustrative. No invented outcomes, metrics or client logos were added; delivery outputs explain the process instead.

RedSun reference URL could not be fetched (timeout), so its animation pacing was not inspected. Original implementation follows the supplied 600ms/20px reveal, 75ms stagger and subtle aurora/edge lighting specifications.

## Motion and accessibility

Framer Motion useAnimate is progressive enhancement: SSR content is visible without client JS. Reveals run once; scroll-linked light reverses with native scrolling and is updated via a single requestAnimationFrame only when scroll/resize requests it. Only viewport-visible cards are lit. Reduced motion renders everything immediately with static light and a completed timeline; no reveal observer starts. Mobile reduces glow/movement. Decorative layers do not intercept pointer events. No new dependencies or continuous particle renderer.

## Verification

- Production build: passed (80 pages); TypeScript: passed; component ESLint: passed.
- scripts/test-capabilities.mjs: passed five localized static pages, six service cards, three steps, anchor presence, visible SSR/no-JS markup and actual enhancement logic under a reduced-motion environment (no animation calls or observer).
- Browser: desktop 1280, Thai tablet 768, Lao mobile 390; no horizontal overflow. Service grids 3/2/1 columns.
- Native services anchor worked; primary CTA navigated to /th/contact. Tab navigation showed a solid focus outline. Existing floating chat opened normally.
- Scroll-linked card edge values changed in the viewport; delivery line progressed to 0.829 and returned to 0 while scrolling upward.
- Company text, heading typography and hero height matched the pre-change browser baseline exactly.
- Browser reduced-motion OS preference was not changed; reduced-motion branch was exercised by the isolated runtime test and the CSS override is included. No live contact submission was made.

The development server was restarted after its pre-existing stale compilation prevented hydration. Current dev server runs on 127.0.0.1:3000.
