# EN / LO / TH localization

The existing next-intl routing and `messages/en.json`, `messages/lo.json`, and
`messages/th.json` remain the source of interface copy. Existing VI and ZH routes
are retained. No translation service or additional dependency was introduced.

## Updated content and implementation

- `messages/{en,lo,th}.json`: reviewed page copy, navigation, feature cards,
  workflow labels, article UI, metadata, footer, chat states, validation, email
  verification templates, and legal notices. All three catalogs have matching keys.
- `src/content/articles/{en,lo,th}.json`: six corresponding editorial drafts.
  Lao now has full article bodies rather than an English fallback. Thai technical
  terminology was corrected. Slugs, categories, draft status, author/date fields,
  and section IDs are preserved.
- `src/i18n/technical-glossary.json`: protected terms and context rules. Ordinary
  words such as security and evaluation remain translated. Do not mechanically
  substitute English words into every sentence.
- `src/i18n/catalog.ts`, `request.ts`, and `src/lib/profile-pages.ts`: English
  leaf-level fallback, including nested arrays. Missing values use readable copy
  rather than exposing translation keys. Catalog parity tests catch omissions
  before fallback is needed.
- `assistant-chat.tsx` and `legal-page.tsx`: removed component-local translation
  dictionaries; use shared messages. Chat errors store codes so the displayed
  message follows the current locale. Native form validity messages are localized.
- `assistant-server.ts` and the assistant API route: localized server-generated
  verification emails and selected-language AI instructions. OTP generation,
  expiration, authorization, encryption, and rate limits are unchanged.
- `src/lib/articles.ts` and `article-index.tsx`: select Lao content, language tags,
  and reading-time segmentation correctly.
- `globals.css` and `articles.css`: Thai/Lao line spacing, wrapping, and content
  height rules; existing Noto Sans Lao / Noto Sans Thai fonts are reused.

## Switching and fallback

The existing language switcher preserves the page, query string, and hash, and
next-intl persists the selected locale in its preference cookie. Localized links
keep the selected language during navigation. An unprefixed Home URL can resolve
to the saved preference; select EN in the menu to intentionally switch to English.

## Verification

- `node scripts/test-localization-en-lo-th.mjs`: matching keys, nonempty values,
  interpolation variables, ICU formatting, unintended English copies, Lao script,
  protected labels, all 18 article bodies, and missing-leaf/array fallback.
- Set `SITE_URL=http://127.0.0.1:3000` to also check rendered localized routes.
- `node scripts/test-assistant.mjs`: isolated provider mocks, including Thai/Lao
  verification email templates, plus existing OTP and authorization regressions.
- Browser review at 1440px, 800px, and 390px: translated pages, cards, article
  search/detail, language switching, and the registration widget. No horizontal
  overflow or clipped card contents was observed in the checked layouts.

## Human review before publication

Translations have been edited for meaning and consistency, but have not been
approved by a native-language company reviewer. Prioritize the new Lao article
bodies, Lao privacy/retention terms, and nuanced architecture vocabulary. The
legal text describes current implementation; it is not legal approval.

Company profile statements remain proposed copy pending company approval.
Integration/Security layer implementation notes and illustrative case-study
qualifications are retained. Editorial drafts remain drafts with no invented
authors, publication dates, customers, certifications, or measured results.

Live OTP delivery and AI output still require the email/AI credentials documented
in `ASSISTANT-SETUP.md`; provider delivery was tested with isolated mocks only.
