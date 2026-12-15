# NATIVE AI assistant — local Test Email + Mock AI

This task is configured for **Mock AI only**, as requested. No real email was sent and no live OpenAI request was made during verification. Existing live-provider code remains available but was not activated or expanded.

## Run locally

Use Node.js 22.13+ (Node 24 recommended). An ignored `.env.development.local` was created with a generated secret, a separate development database, and:

```dotenv
NODE_ENV=development
CHAT_PUBLIC_ORIGIN=http://127.0.0.1:3000
CHAT_SECRET=<a stable random secret of at least 32 characters>
CHAT_DATABASE_PATH=.data/assistant-development.sqlite
CHAT_TRUST_PROXY=false
CHAT_EMAIL_MODE=test
CHAT_AI_MODE=mock
```

The actual secret is in the ignored local file, not this document or the browser. Do not commit or share that file. Do not reuse the development database or secret for production.

1. Run `npm run dev -- --hostname 127.0.0.1 --port 3000`.
2. Open **http://127.0.0.1:3000/**. Use this exact origin; `localhost` is a different origin. To use localhost, change `CHAT_PUBLIC_ORIGIN` and restart.
3. Open the floating chat. Confirm **TEST MODE** and **MOCK AI** are visible.
4. Register with a test name, surname, any conventional valid Email address, and privacy consent. In Test Email mode nothing is delivered to the address.
5. Retrieve the current random OTP in a local terminal:

```powershell
node --env-file=.env.development.local scripts/assistant-test-otp.mjs --email your-test@example.com
```

6. Try an incorrect code, then enter the retrieved code. Codes expire in 10 minutes, allow five attempts, and are one-time use. Resend is limited by a 60-second cooldown and five sends/address/hour.
7. Send a message. The returned text is explicitly labeled **Mock AI**: a scripted interface test using localized public service names and official contact information. It is not live AI inference or a claim of semantic question answering.
8. Close/reopen or reload the page: the verified session and conversation persist. Enter sends; Shift+Enter inserts a newline. New Conversation asks for confirmation before clearing history.

There is no OTP retrieval API route or frontend “show code” button. The CLI reads an encrypted, expiring development outbox and requires access to the local server secret and database. Codes are never logged by the server or returned in registration responses. The CLI displays a test code only on explicit developer invocation.

## Development-mode isolation

Both modes require `NODE_ENV=development`, a localhost/127.0.0.1/::1 configured origin, and no CI or Vercel environment. Flags are ignored in production. Test OTP digests and test sessions use a separate cryptographic namespace, so a development verification/session cannot be reused under production mode even if an operator mistakenly reuses storage. Use separate storage anyway.

No fixed code, verification bypass, or browser storage flag is used. Every Mock AI message still requires successful server-side OTP verification and rate limits. Old mock answers retain their source label in history.

## Live email requirements (not tested)

The existing Resend path needs `RESEND_API_KEY` and `CHAT_EMAIL_FROM` on a verified sending domain. Use a restricted sending key. Set `CHAT_EMAIL_MODE=live` in an appropriate server environment and restart. Registration now accepts Email addresses from any provider, not only Gmail. Standard ASCII mailbox/domain addresses are validated; display-name addresses and quoted/SMTPUTF8 local parts are not supported.

## Live AI requirements (not activated)

The pre-existing OpenAI Responses API path needs `OPENAI_API_KEY` and an explicitly configured `OPENAI_MODEL` enabled for the account. No API key was invented or configured. The user chose Mock AI only, so live inference and the proposed company-knowledge prompt update remain out of scope for this delivery. Obtain authorization before enabling external message processing. Existing live API code was regression-tested with isolated intercepted provider requests only, not with real provider accounts.

If AI credentials are missing and Mock AI is off, the verified chat displays a configuration message and disables sending. Email verification can be tested independently of AI configuration.

## Persistence, authorization and privacy

- One persistent Node host using built-in `node:sqlite`. Do not use ephemeral storage or multiple replicas sharing a network SQLite file; migrate to an appropriate managed database before horizontal scaling.
- Profiles and message bodies use AES-256-GCM. OTP verification uses keyed hashes; only the development outbox has an encrypted recoverable test code. Sessions are opaque random tokens stored as keyed hashes, with HttpOnly, SameSite=Strict cookies and Secure cookies on HTTPS.
- Name/surname are required, trimmed, Unicode-aware, and limited to 70 characters. Email format and affirmative consent are checked on the server. Gmail dot/plus aliases retain shared quotas; distinct addresses at other providers are not collapsed together.
- Same-origin checks, honeypot, persistent per-address/ingress quotas, five OTP guesses, 60-second resend cooldown, and per-profile/global chat quotas remain in place. Leave `CHAT_TRUST_PROXY=false` unless an ingress overwrites X-Real-IP.
- Session duration is seven days. Messages and inactive profiles expire after 30 days. Request-triggered cleanup runs at most once/minute; idle systems clean up on their next request. Expired encrypted test codes are removed during cleanup or when their challenge is consumed/deleted. The CLI refuses expired or locked challenges immediately.
- Production requires HTTPS, a securely backed-up stable secret, persistent database storage, restricted filesystem permissions, a reviewed privacy notice and appropriate deployment monitoring. Development flags are not a production email or AI substitute.

## Verification performed

`node scripts/test-assistant.mjs` covers format/consent checks, non-Gmail addresses, origin rejection, persistent rate limits, OTP expiry/cooldown/five-attempt lockout/one-time use, encrypted persistence, authenticated history/chat, generation locking, reset/retention, development CLI retrieval, Mock AI streaming, no development provider calls, no OTP HTTP endpoint, and production/CI/non-local rejection.

Browser verification covered registration → wrong/right OTP → Mock AI reply in EN, LO, and TH; reopen persistence; Enter/Shift+Enter; desktop and 390px mobile layout. No real email delivery or live AI answer is claimed.

## Changed implementation files

- `src/lib/assistant-server.ts`: any-provider Email, mode guards, encrypted development outbox, test session isolation, persistent message source labels.
- `src/lib/assistant-mock.ts`: clearly labeled local scripted stream.
- `src/lib/assistant-knowledge.ts`: public-site facts used for mock contact details; proposed profile cards and draft articles excluded. Not wired into live inference.
- `src/app/api/assistant/[action]/route.ts`: mode status, independent Email/AI readiness, authenticated mock branch.
- `src/components/assistant-chat.tsx`, `assistant-chat.css`: localized forms, test/mock notices, expiry timer, mock labels and mobile scrolling.
- `messages/*.json`: assistant/consent/legal Gmail wording changed to Email; EN/LO/TH intro, configuration and test-mode states. Unrelated page content preserved.
- `scripts/assistant-test-otp.mjs`, `scripts/test-assistant.mjs`, `.env.example` and this setup document.

Existing provider references: [OpenAI streaming responses](https://developers.openai.com/api/docs/guides/streaming-responses), [Resend email API](https://resend.com/docs/api-reference/emails/send-email).


## Two-path floating widget (October 2026)

The widget opens Welcome. Start AI Chat creates a separate anonymous, HttpOnly, same-site session and opens the existing Mock AI interface without names, Email or OTP. Anonymous history expires after 24 hours. Contact Us collects names, Email, optional subject, a required inquiry (up to 4,000 characters) and consent. OTP verification is required only for this path.

New server endpoints live under `/api/assistant-flow/`: state, start, chat, reset, register, resend, verify and submit. Existing authenticated assistant endpoints remain for compatibility. Guest sessions cannot call authenticated inquiry endpoints. OTP verification establishes the contact session; submission reads only the encrypted, verified draft from that session, never replacement client content. Inquiry IDs persist across retries and resends. Notification delivery uses an exclusive lease and provider idempotency key. Unresolved notification attempts older than 23 hours remain pending for manual reconciliation to avoid duplicate sends after the provider idempotency window expires.

TEST MODE saves verified inquiries encrypted locally and explicitly shows **Test inquiry saved**, never a false email-delivery success. In live email mode configure `CHAT_CONTACT_EMAIL=Info@nativelab.ai` (the company-confirmed inbox), `RESEND_API_KEY` and a verified `CHAT_EMAIL_FROM`. Missing settings or notification failures produce a pending state with a safe retry. A sent state means the email provider accepted the notification; inbox delivery is not independently verified. No real OTP or company notification was sent during implementation tests.

The running development configuration remains **Mock AI**, as previously requested. The existing live AI streaming adapter is shared by authenticated and anonymous chat when live mode and server credentials are explicitly configured; it receives only public company context and conversation messages, not contact form fields or OTPs. No live provider credentials were added and no real model requests were made during implementation. Missing AI configuration is reported honestly; it does not silently pretend to be live AI.

UI translations were added under `Assistant.flow` in EN, LO and TH; other site sections and translations are preserved. Mock labels remain visible. Provider policy links removed earlier remain absent.

Verification: isolated integration tests cover public chat, unauthorized access, required inquiry validation, wrong/correct OTP, encrypted inquiry persistence, idempotent acceptance, independent chat reset, notification pending/failure/retry/sent contracts (all provider requests intercepted), origin protection and test-mode restrictions. Browser checks cover EN/LO/TH UI, a full Lao mock conversation and contact verification, fresh contact form reset, and a 390px mobile viewport.
