# GA4 setup — G-LZ8357KHEG

The locale root mounts one Next.js Script tag after optional analytics consent. New EN/LO/TH consent strings are centralized separately; existing translation files are unchanged. The privacy page includes the same disclosure. Analytics preferences at bottom-left let visitors withdraw consent; advertising storage/signals remain disabled. No Google script loads before consent.

## Required Google Analytics account configuration

Before enabling production traffic, open Admin → Data streams → Web → Enhanced measurement and **disable Enhanced measurement** for this stream. This implementation sends manual page views and explicit events. In particular, Google history-based page views can otherwise duplicate manual views even with send_page_view:false. Disabling automatic form/search/outbound events also prevents accidental capture of form/search/link values. Check there is no second Google Tag/GTM install in hosting or account settings.

Keep Google data collection settings restricted to the intended analytics use. Choose an appropriate retention period in the account. The site does not send user IDs, form values, OTP, chat content, search text, URL query/hash, or incoming referrer. Only allowlisted public routes/article slugs, language, document title and fixed contact identifiers are sent.

## Events

- page_view: initial accepted visit and client-side path changes, includes localized public path/title/language; consecutive same-path effects deduplicated.
- article_view: rendered article detail route.
- contact_click, capabilities_click: matching internal link activation.
- contact_type_select: six fixed contact-card identifiers. Mailto is an intent, not a successful submission or booking.
- chat_open: launcher changes closed → open.
- chat_start: successful chat-start API response.
- contact_form_submit: only sent inquiry response, once per new form; test/pending/failure excluded.
- language_change: selecting a different language.
- article_search: explicit nonempty search submit; query omitted.
- meeting_request: reserved, intentionally not emitted because no supported calendar/meeting confirmation exists.

## Verification

Development does not load/send Google Analytics by default, avoiding contamination with localhost tests. To explicitly test locally, set NEXT_PUBLIC_ANALYTICS_ENABLE_LOCAL=true and restart. Accept analytics, use Tag Assistant debug mode, then inspect DebugView/Realtime in the authorized Analytics account. Verify one page_view per navigation and no default/enhanced events or sensitive parameters. Do not add this localhost flag for normal development. Blocking tracking/ad-blockers may prevent delivery.

Account-side Enhanced measurement, DebugView, Realtime and actual report ingestion require access to the property; code-level checks cannot confirm these settings. Do not mark contact intent or test submissions as conversion/key events. Configure the confirmed contact_form_submit as a key event only if desired.

Official reference: https://developers.google.com/analytics/devguides/collection/ga4/views?technology=websites

## Changed files and checks

Created: src/components/google-analytics.tsx, src/components/google-analytics.css, src/lib/analytics.ts, src/lib/analytics-copy.ts, scripts/test-analytics.mjs, ANALYTICS-SETUP.md.
Modified for integration only: src/app/[locale]/layout.tsx, src/components/floating-chat.tsx, assistant-chat.tsx, language-switcher.tsx, profile-page.tsx, article-index.tsx, legal-page.tsx. No existing catalog strings, backend APIs, Navbar/Footer layouts or animation logic changed.

Validation: targeted ESLint and TypeScript passed; production build generated 80 pages successfully. The analytics contract test passed consent/withdrawal gating, event/parameter allowlists, 24 EN/LO/TH public routes, rejection of private paths, and URL query/hash/PII exclusion. Browser verified Lao consent UI, decline/reopen behavior, no horizontal overflow on mobile, and zero Google tag scripts before consent. Local GA delivery remains disabled; external gtag delivery and GA report ingestion were not exercised and require account-side setup and Tag Assistant/DebugView validation. No real form submission, OTP, or chat conversation was sent to GA in testing.
