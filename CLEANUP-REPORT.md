# Safe cleanup report

Scope: confirmed dead code only. No visible website copy, styles, routing or business logic was redesigned. The working tree already contained extensive user changes; those were preserved. All surviving translation values were compared with the pre-cleanup snapshot and are unchanged.

## Modified files

- `messages/en.json`
- `messages/ja.json`
- `messages/lo.json`
- `messages/th.json`
- `messages/vi.json`
- `messages/zh-CN.json`
- `scripts/test-localization-en-lo-th.mjs`
- `scripts/validate-site.mjs`
- `src/app/api/assistant/[action]/route.ts`
- `src/components/assistant-chat.css`
- `src/components/assistant-chat.tsx`
- `src/components/profile-page.tsx`
- `src/lib/profile-pages.ts`

## Removed files

- `public/file.svg`
- `public/globe.svg`
- `public/next.svg`
- `public/vercel.svg`
- `public/window.svg`
- `scripts/complete-vietnamese.mjs`
- `src/components/ai-core.tsx`
- `src/components/contact-renderer.ts`
- `src/components/eval-panel.tsx`

The three components (AiCore, EvalPanel and createContactRenderer) had no imports, dynamic loader references, barrel exports or test consumers. Contact currently uses the active ambient-network renderer. Case and Company renderers remain active and were preserved.

The five removed SVGs were unused Next.js starter illustrations. The removed Vietnamese script was an unreferenced, one-off migration that would restore obsolete three/four-card layouts, PROOF sections and old METHOD labels if run today. No package script or runtime loader invoked it.

## Translation cleanup

Removed `Profiles.*.proofKicker` and `proofTitle` from all catalogs. Removed `proof` arrays only for Company, Capabilities, Technology and Case Studies, whose sections are no longer rendered. Contact's `proof` array remains active in the CTA and is preserved. Updated the shared content type to make that data optional for other pages.

Removed legacy `Chat.status`, `greeting`, `email`, `phone`, and `contact`; the current widget reads Assistant.flow content and only Chat.open/close. Kept all Assistant errors, OTP emails and dynamic state data.

Removed 301 leaf translation strings across six catalogs. No surviving translation values were changed.

## Other cleanup

- Removed two unused API imports and combined duplicate imports from assistant-server.
- Removed a write-only busyRef left behind by the previous chat flow; existing busy state and AbortController remain.
- Removed two orphan CSS rules targeting links/buttons no longer present inside the privacy/data blocks. Focus, mobile, honeypot and confirmation styles remain.
- Renamed the test's local `module` binding to `catalogModule` to satisfy Next.js lint without changing the test.
- Replaced obsolete smoke-test expectations for studio@nativelab.ai and the old Case Studies hero with the configured contact email and active workflow network.

## Kept for safety / manual review

- Public raster artwork and original logo image: currently unreferenced by runtime but retained as design source assets, with provenance documentation.
- Root screenshots, historical reports and asset prompts: user-facing review artifacts, not disposable runtime code.
- ja catalog, legacy locale redirects, ZH/VI translations, both assistant API route families: retained for compatibility.
- Dynamic translation keys, error codes, configuration paths, state-dependent CSS, all active animation renderers, TEST MODE, Mock AI and encrypted OTP CLI.
- Packages and lockfiles: no evidence justifying dependency removal; unchanged.
- Wordmark `<img>`: existing SVG presentation preserved; changing to next/image is outside behavior-neutral cleanup.

## Verification results

- Production build: PASS, 80 generated pages and both assistant endpoint families.
- Strict TypeScript (`--noEmit --noUnusedLocals --noUnusedParameters`): PASS.
- Lint: PASS with zero errors; one existing next/no-img-element warning at site-chrome.tsx:47.
- Rendered comparison: PASS, identical visible SSR text and href links across 45 EN/LO/TH routes (main pages, legal pages and six article details).
- validate-site: PASS, five matching catalogs and 30 localized routes.
- locale redirect suite: PASS, 40 routes plus cookie, invalid locale, legacy, query-string, RSC and 404 cases.
- article suite: PASS, EN/TH listing and all six details, metadata, draft status, covers, TOC and 404.
- localized renderer suite: PASS, 30 Unicode-safe headings and all six animation renderers including reduced motion.
- assistant integration suite: PASS, anonymous chat, OTP expiry/resend/attempt limits, unauthorized rejection, encryption, idempotent inquiries, notification retry contracts, history/reset and mode isolation. External providers are intercepted only inside isolated tests; no real email or live AI request was made.
- Browser: Mock AI streaming, back navigation and existing history work. 390px mobile widget stays within the viewport without horizontal overflow. Production build left the pre-existing dev process stale; restarted only this project's verified Node process, then browser interactions passed.

Two legacy linguistic audit scripts still fail on content/allowlist assumptions present before cleanup:

1. test-localization-en-lo-th.mjs rejects the intentionally English LO Home.hero.panelLabel (Operating Mode).
2. localization-check.mjs rejects protected technical English (Workflow/Agent) in Thai Metadata.description.

These are not missing-key or rendering failures. Existing translations and assertions were not broadened or rewritten to force a pass. The pre-cleanup translation backup confirms those values were already present. A separate localization-test policy review is needed.

Local review backups and the 45-route baseline are in `.data/cleanup-audit/` (ignored). Source backups use `.bak` extensions so they cannot be picked up by TypeScript or lint.

## Removed translation leaf inventory

- `messages/en.json: Chat.contact`
- `messages/en.json: Chat.email`
- `messages/en.json: Chat.greeting`
- `messages/en.json: Chat.phone`
- `messages/en.json: Chat.status`
- `messages/en.json: Profiles.capabilities.proof.0.description`
- `messages/en.json: Profiles.capabilities.proof.0.outcome`
- `messages/en.json: Profiles.capabilities.proof.0.sector`
- `messages/en.json: Profiles.capabilities.proof.0.title`
- `messages/en.json: Profiles.capabilities.proof.1.description`
- `messages/en.json: Profiles.capabilities.proof.1.outcome`
- `messages/en.json: Profiles.capabilities.proof.1.sector`
- `messages/en.json: Profiles.capabilities.proof.1.title`
- `messages/en.json: Profiles.capabilities.proofKicker`
- `messages/en.json: Profiles.capabilities.proofTitle`
- `messages/en.json: Profiles.case-studies.proof.0.description`
- `messages/en.json: Profiles.case-studies.proof.0.outcome`
- `messages/en.json: Profiles.case-studies.proof.0.sector`
- `messages/en.json: Profiles.case-studies.proof.0.title`
- `messages/en.json: Profiles.case-studies.proof.1.description`
- `messages/en.json: Profiles.case-studies.proof.1.outcome`
- `messages/en.json: Profiles.case-studies.proof.1.sector`
- `messages/en.json: Profiles.case-studies.proof.1.title`
- `messages/en.json: Profiles.case-studies.proof.2.description`
- `messages/en.json: Profiles.case-studies.proof.2.outcome`
- `messages/en.json: Profiles.case-studies.proof.2.sector`
- `messages/en.json: Profiles.case-studies.proof.2.title`
- `messages/en.json: Profiles.case-studies.proofKicker`
- `messages/en.json: Profiles.case-studies.proofTitle`
- `messages/en.json: Profiles.company.proof.0.description`
- `messages/en.json: Profiles.company.proof.0.outcome`
- `messages/en.json: Profiles.company.proof.0.sector`
- `messages/en.json: Profiles.company.proof.0.title`
- `messages/en.json: Profiles.company.proof.1.description`
- `messages/en.json: Profiles.company.proof.1.outcome`
- `messages/en.json: Profiles.company.proof.1.sector`
- `messages/en.json: Profiles.company.proof.1.title`
- `messages/en.json: Profiles.company.proofKicker`
- `messages/en.json: Profiles.company.proofTitle`
- `messages/en.json: Profiles.contact.proofKicker`
- `messages/en.json: Profiles.contact.proofTitle`
- `messages/en.json: Profiles.technology.proof.0.description`
- `messages/en.json: Profiles.technology.proof.0.outcome`
- `messages/en.json: Profiles.technology.proof.0.sector`
- `messages/en.json: Profiles.technology.proof.0.title`
- `messages/en.json: Profiles.technology.proof.1.description`
- `messages/en.json: Profiles.technology.proof.1.outcome`
- `messages/en.json: Profiles.technology.proof.1.sector`
- `messages/en.json: Profiles.technology.proof.1.title`
- `messages/en.json: Profiles.technology.proofKicker`
- `messages/en.json: Profiles.technology.proofTitle`
- `messages/ja.json: Profiles.capabilities.proof.0.description`
- `messages/ja.json: Profiles.capabilities.proof.0.outcome`
- `messages/ja.json: Profiles.capabilities.proof.0.sector`
- `messages/ja.json: Profiles.capabilities.proof.0.title`
- `messages/ja.json: Profiles.capabilities.proof.1.description`
- `messages/ja.json: Profiles.capabilities.proof.1.outcome`
- `messages/ja.json: Profiles.capabilities.proof.1.sector`
- `messages/ja.json: Profiles.capabilities.proof.1.title`
- `messages/ja.json: Profiles.capabilities.proofKicker`
- `messages/ja.json: Profiles.capabilities.proofTitle`
- `messages/ja.json: Profiles.case-studies.proof.0.description`
- `messages/ja.json: Profiles.case-studies.proof.0.outcome`
- `messages/ja.json: Profiles.case-studies.proof.0.sector`
- `messages/ja.json: Profiles.case-studies.proof.0.title`
- `messages/ja.json: Profiles.case-studies.proof.1.description`
- `messages/ja.json: Profiles.case-studies.proof.1.outcome`
- `messages/ja.json: Profiles.case-studies.proof.1.sector`
- `messages/ja.json: Profiles.case-studies.proof.1.title`
- `messages/ja.json: Profiles.case-studies.proof.2.description`
- `messages/ja.json: Profiles.case-studies.proof.2.outcome`
- `messages/ja.json: Profiles.case-studies.proof.2.sector`
- `messages/ja.json: Profiles.case-studies.proof.2.title`
- `messages/ja.json: Profiles.case-studies.proofKicker`
- `messages/ja.json: Profiles.case-studies.proofTitle`
- `messages/ja.json: Profiles.company.proof.0.description`
- `messages/ja.json: Profiles.company.proof.0.outcome`
- `messages/ja.json: Profiles.company.proof.0.sector`
- `messages/ja.json: Profiles.company.proof.0.title`
- `messages/ja.json: Profiles.company.proof.1.description`
- `messages/ja.json: Profiles.company.proof.1.outcome`
- `messages/ja.json: Profiles.company.proof.1.sector`
- `messages/ja.json: Profiles.company.proof.1.title`
- `messages/ja.json: Profiles.company.proofKicker`
- `messages/ja.json: Profiles.company.proofTitle`
- `messages/ja.json: Profiles.contact.proofKicker`
- `messages/ja.json: Profiles.contact.proofTitle`
- `messages/ja.json: Profiles.technology.proof.0.description`
- `messages/ja.json: Profiles.technology.proof.0.outcome`
- `messages/ja.json: Profiles.technology.proof.0.sector`
- `messages/ja.json: Profiles.technology.proof.0.title`
- `messages/ja.json: Profiles.technology.proof.1.description`
- `messages/ja.json: Profiles.technology.proof.1.outcome`
- `messages/ja.json: Profiles.technology.proof.1.sector`
- `messages/ja.json: Profiles.technology.proof.1.title`
- `messages/ja.json: Profiles.technology.proofKicker`
- `messages/ja.json: Profiles.technology.proofTitle`
- `messages/lo.json: Chat.contact`
- `messages/lo.json: Chat.email`
- `messages/lo.json: Chat.greeting`
- `messages/lo.json: Chat.phone`
- `messages/lo.json: Chat.status`
- `messages/lo.json: Profiles.capabilities.proof.0.description`
- `messages/lo.json: Profiles.capabilities.proof.0.outcome`
- `messages/lo.json: Profiles.capabilities.proof.0.sector`
- `messages/lo.json: Profiles.capabilities.proof.0.title`
- `messages/lo.json: Profiles.capabilities.proof.1.description`
- `messages/lo.json: Profiles.capabilities.proof.1.outcome`
- `messages/lo.json: Profiles.capabilities.proof.1.sector`
- `messages/lo.json: Profiles.capabilities.proof.1.title`
- `messages/lo.json: Profiles.capabilities.proofKicker`
- `messages/lo.json: Profiles.capabilities.proofTitle`
- `messages/lo.json: Profiles.case-studies.proof.0.description`
- `messages/lo.json: Profiles.case-studies.proof.0.outcome`
- `messages/lo.json: Profiles.case-studies.proof.0.sector`
- `messages/lo.json: Profiles.case-studies.proof.0.title`
- `messages/lo.json: Profiles.case-studies.proof.1.description`
- `messages/lo.json: Profiles.case-studies.proof.1.outcome`
- `messages/lo.json: Profiles.case-studies.proof.1.sector`
- `messages/lo.json: Profiles.case-studies.proof.1.title`
- `messages/lo.json: Profiles.case-studies.proof.2.description`
- `messages/lo.json: Profiles.case-studies.proof.2.outcome`
- `messages/lo.json: Profiles.case-studies.proof.2.sector`
- `messages/lo.json: Profiles.case-studies.proof.2.title`
- `messages/lo.json: Profiles.case-studies.proofKicker`
- `messages/lo.json: Profiles.case-studies.proofTitle`
- `messages/lo.json: Profiles.company.proof.0.description`
- `messages/lo.json: Profiles.company.proof.0.outcome`
- `messages/lo.json: Profiles.company.proof.0.sector`
- `messages/lo.json: Profiles.company.proof.0.title`
- `messages/lo.json: Profiles.company.proof.1.description`
- `messages/lo.json: Profiles.company.proof.1.outcome`
- `messages/lo.json: Profiles.company.proof.1.sector`
- `messages/lo.json: Profiles.company.proof.1.title`
- `messages/lo.json: Profiles.company.proofKicker`
- `messages/lo.json: Profiles.company.proofTitle`
- `messages/lo.json: Profiles.contact.proofKicker`
- `messages/lo.json: Profiles.contact.proofTitle`
- `messages/lo.json: Profiles.technology.proof.0.description`
- `messages/lo.json: Profiles.technology.proof.0.outcome`
- `messages/lo.json: Profiles.technology.proof.0.sector`
- `messages/lo.json: Profiles.technology.proof.0.title`
- `messages/lo.json: Profiles.technology.proof.1.description`
- `messages/lo.json: Profiles.technology.proof.1.outcome`
- `messages/lo.json: Profiles.technology.proof.1.sector`
- `messages/lo.json: Profiles.technology.proof.1.title`
- `messages/lo.json: Profiles.technology.proofKicker`
- `messages/lo.json: Profiles.technology.proofTitle`
- `messages/th.json: Chat.contact`
- `messages/th.json: Chat.email`
- `messages/th.json: Chat.greeting`
- `messages/th.json: Chat.phone`
- `messages/th.json: Chat.status`
- `messages/th.json: Profiles.capabilities.proof.0.description`
- `messages/th.json: Profiles.capabilities.proof.0.outcome`
- `messages/th.json: Profiles.capabilities.proof.0.sector`
- `messages/th.json: Profiles.capabilities.proof.0.title`
- `messages/th.json: Profiles.capabilities.proof.1.description`
- `messages/th.json: Profiles.capabilities.proof.1.outcome`
- `messages/th.json: Profiles.capabilities.proof.1.sector`
- `messages/th.json: Profiles.capabilities.proof.1.title`
- `messages/th.json: Profiles.capabilities.proofKicker`
- `messages/th.json: Profiles.capabilities.proofTitle`
- `messages/th.json: Profiles.case-studies.proof.0.description`
- `messages/th.json: Profiles.case-studies.proof.0.outcome`
- `messages/th.json: Profiles.case-studies.proof.0.sector`
- `messages/th.json: Profiles.case-studies.proof.0.title`
- `messages/th.json: Profiles.case-studies.proof.1.description`
- `messages/th.json: Profiles.case-studies.proof.1.outcome`
- `messages/th.json: Profiles.case-studies.proof.1.sector`
- `messages/th.json: Profiles.case-studies.proof.1.title`
- `messages/th.json: Profiles.case-studies.proof.2.description`
- `messages/th.json: Profiles.case-studies.proof.2.outcome`
- `messages/th.json: Profiles.case-studies.proof.2.sector`
- `messages/th.json: Profiles.case-studies.proof.2.title`
- `messages/th.json: Profiles.case-studies.proofKicker`
- `messages/th.json: Profiles.case-studies.proofTitle`
- `messages/th.json: Profiles.company.proof.0.description`
- `messages/th.json: Profiles.company.proof.0.outcome`
- `messages/th.json: Profiles.company.proof.0.sector`
- `messages/th.json: Profiles.company.proof.0.title`
- `messages/th.json: Profiles.company.proof.1.description`
- `messages/th.json: Profiles.company.proof.1.outcome`
- `messages/th.json: Profiles.company.proof.1.sector`
- `messages/th.json: Profiles.company.proof.1.title`
- `messages/th.json: Profiles.company.proofKicker`
- `messages/th.json: Profiles.company.proofTitle`
- `messages/th.json: Profiles.contact.proofKicker`
- `messages/th.json: Profiles.contact.proofTitle`
- `messages/th.json: Profiles.technology.proof.0.description`
- `messages/th.json: Profiles.technology.proof.0.outcome`
- `messages/th.json: Profiles.technology.proof.0.sector`
- `messages/th.json: Profiles.technology.proof.0.title`
- `messages/th.json: Profiles.technology.proof.1.description`
- `messages/th.json: Profiles.technology.proof.1.outcome`
- `messages/th.json: Profiles.technology.proof.1.sector`
- `messages/th.json: Profiles.technology.proof.1.title`
- `messages/th.json: Profiles.technology.proofKicker`
- `messages/th.json: Profiles.technology.proofTitle`
- `messages/vi.json: Chat.contact`
- `messages/vi.json: Chat.email`
- `messages/vi.json: Chat.greeting`
- `messages/vi.json: Chat.phone`
- `messages/vi.json: Chat.status`
- `messages/vi.json: Profiles.capabilities.proof.0.description`
- `messages/vi.json: Profiles.capabilities.proof.0.outcome`
- `messages/vi.json: Profiles.capabilities.proof.0.sector`
- `messages/vi.json: Profiles.capabilities.proof.0.title`
- `messages/vi.json: Profiles.capabilities.proof.1.description`
- `messages/vi.json: Profiles.capabilities.proof.1.outcome`
- `messages/vi.json: Profiles.capabilities.proof.1.sector`
- `messages/vi.json: Profiles.capabilities.proof.1.title`
- `messages/vi.json: Profiles.capabilities.proofKicker`
- `messages/vi.json: Profiles.capabilities.proofTitle`
- `messages/vi.json: Profiles.case-studies.proof.0.description`
- `messages/vi.json: Profiles.case-studies.proof.0.outcome`
- `messages/vi.json: Profiles.case-studies.proof.0.sector`
- `messages/vi.json: Profiles.case-studies.proof.0.title`
- `messages/vi.json: Profiles.case-studies.proof.1.description`
- `messages/vi.json: Profiles.case-studies.proof.1.outcome`
- `messages/vi.json: Profiles.case-studies.proof.1.sector`
- `messages/vi.json: Profiles.case-studies.proof.1.title`
- `messages/vi.json: Profiles.case-studies.proof.2.description`
- `messages/vi.json: Profiles.case-studies.proof.2.outcome`
- `messages/vi.json: Profiles.case-studies.proof.2.sector`
- `messages/vi.json: Profiles.case-studies.proof.2.title`
- `messages/vi.json: Profiles.case-studies.proofKicker`
- `messages/vi.json: Profiles.case-studies.proofTitle`
- `messages/vi.json: Profiles.company.proof.0.description`
- `messages/vi.json: Profiles.company.proof.0.outcome`
- `messages/vi.json: Profiles.company.proof.0.sector`
- `messages/vi.json: Profiles.company.proof.0.title`
- `messages/vi.json: Profiles.company.proof.1.description`
- `messages/vi.json: Profiles.company.proof.1.outcome`
- `messages/vi.json: Profiles.company.proof.1.sector`
- `messages/vi.json: Profiles.company.proof.1.title`
- `messages/vi.json: Profiles.company.proofKicker`
- `messages/vi.json: Profiles.company.proofTitle`
- `messages/vi.json: Profiles.contact.proofKicker`
- `messages/vi.json: Profiles.contact.proofTitle`
- `messages/vi.json: Profiles.technology.proof.0.description`
- `messages/vi.json: Profiles.technology.proof.0.outcome`
- `messages/vi.json: Profiles.technology.proof.0.sector`
- `messages/vi.json: Profiles.technology.proof.0.title`
- `messages/vi.json: Profiles.technology.proof.1.description`
- `messages/vi.json: Profiles.technology.proof.1.outcome`
- `messages/vi.json: Profiles.technology.proof.1.sector`
- `messages/vi.json: Profiles.technology.proof.1.title`
- `messages/vi.json: Profiles.technology.proofKicker`
- `messages/vi.json: Profiles.technology.proofTitle`
- `messages/zh-CN.json: Chat.contact`
- `messages/zh-CN.json: Chat.email`
- `messages/zh-CN.json: Chat.greeting`
- `messages/zh-CN.json: Chat.phone`
- `messages/zh-CN.json: Chat.status`
- `messages/zh-CN.json: Profiles.capabilities.proof.0.description`
- `messages/zh-CN.json: Profiles.capabilities.proof.0.outcome`
- `messages/zh-CN.json: Profiles.capabilities.proof.0.sector`
- `messages/zh-CN.json: Profiles.capabilities.proof.0.title`
- `messages/zh-CN.json: Profiles.capabilities.proof.1.description`
- `messages/zh-CN.json: Profiles.capabilities.proof.1.outcome`
- `messages/zh-CN.json: Profiles.capabilities.proof.1.sector`
- `messages/zh-CN.json: Profiles.capabilities.proof.1.title`
- `messages/zh-CN.json: Profiles.capabilities.proofKicker`
- `messages/zh-CN.json: Profiles.capabilities.proofTitle`
- `messages/zh-CN.json: Profiles.case-studies.proof.0.description`
- `messages/zh-CN.json: Profiles.case-studies.proof.0.outcome`
- `messages/zh-CN.json: Profiles.case-studies.proof.0.sector`
- `messages/zh-CN.json: Profiles.case-studies.proof.0.title`
- `messages/zh-CN.json: Profiles.case-studies.proof.1.description`
- `messages/zh-CN.json: Profiles.case-studies.proof.1.outcome`
- `messages/zh-CN.json: Profiles.case-studies.proof.1.sector`
- `messages/zh-CN.json: Profiles.case-studies.proof.1.title`
- `messages/zh-CN.json: Profiles.case-studies.proof.2.description`
- `messages/zh-CN.json: Profiles.case-studies.proof.2.outcome`
- `messages/zh-CN.json: Profiles.case-studies.proof.2.sector`
- `messages/zh-CN.json: Profiles.case-studies.proof.2.title`
- `messages/zh-CN.json: Profiles.case-studies.proofKicker`
- `messages/zh-CN.json: Profiles.case-studies.proofTitle`
- `messages/zh-CN.json: Profiles.company.proof.0.description`
- `messages/zh-CN.json: Profiles.company.proof.0.outcome`
- `messages/zh-CN.json: Profiles.company.proof.0.sector`
- `messages/zh-CN.json: Profiles.company.proof.0.title`
- `messages/zh-CN.json: Profiles.company.proof.1.description`
- `messages/zh-CN.json: Profiles.company.proof.1.outcome`
- `messages/zh-CN.json: Profiles.company.proof.1.sector`
- `messages/zh-CN.json: Profiles.company.proof.1.title`
- `messages/zh-CN.json: Profiles.company.proofKicker`
- `messages/zh-CN.json: Profiles.company.proofTitle`
- `messages/zh-CN.json: Profiles.contact.proofKicker`
- `messages/zh-CN.json: Profiles.contact.proofTitle`
- `messages/zh-CN.json: Profiles.technology.proof.0.description`
- `messages/zh-CN.json: Profiles.technology.proof.0.outcome`
- `messages/zh-CN.json: Profiles.technology.proof.0.sector`
- `messages/zh-CN.json: Profiles.technology.proof.0.title`
- `messages/zh-CN.json: Profiles.technology.proof.1.description`
- `messages/zh-CN.json: Profiles.technology.proof.1.outcome`
- `messages/zh-CN.json: Profiles.technology.proof.1.sector`
- `messages/zh-CN.json: Profiles.technology.proof.1.title`
- `messages/zh-CN.json: Profiles.technology.proofKicker`
- `messages/zh-CN.json: Profiles.technology.proofTitle`
