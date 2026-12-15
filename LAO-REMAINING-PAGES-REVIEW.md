# Lao localization review — remaining pages

Updated only Lao localization resources. Home and Company page content, EN/TH translations, routes, components, styles and animations are unchanged. The global Floating Chat is updated as explicitly requested, including when opened on Home or Company.

## Company reference

Company uses direct, complete Lao sentences, consistent “ພວກເຮົາ” and “ທ່ານ”, and concrete wording for access permissions, source references, review and governance. This pass follows that style and the new protected-terminology rules, without rewriting Company.

## Files

- messages/lo.json: Capabilities, Technology (including workflow), Case Studies, Contact, Article controls, Floating Chat and OTP email text.
- src/content/articles/lo.json: all six articles reviewed against English; targeted terminology, wording and mixed-script spacing corrections. Routes, section IDs, categories, covers, draft status, authors and dates are preserved.

Changed catalog values: 139. Changed article text values: 17.

| Scope | Changed values |
| --- | ---: |
| Profiles.capabilities | 22 |
| Profiles.technology | 39 |
| Profiles.case-studies | 24 |
| Profiles.contact | 22 |
| Chat | 2 |
| Articles | 6 |
| Assistant | 22 |
| AssistantEmail | 2 |

## Meaning and terminology

Restored omitted CRM/ERP integration, inventory anomalies, structured document extraction, traceability, failure patterns and regression risk. Illustrative case-study labels and proposed architecture qualifications remain; no company claims were added.

Retained technical terminology: AI, Agent / AI Agent, Workflow, RAG, API, VPC, Private Cloud, On-premise, Deployment, Evaluation, Prompt, Multimodal, Email and OTP. Other protected names (LLM, SDK, Python, PyTorch, LangChain, OpenAI API, Fine-tuning, Token) were not translated or added to imply extra capabilities. Ordinary explanations remain Lao.

## Verification

- Exact comparison: Home, Company, Metadata, Navigation, Visual, Footer and Legal catalog subtrees unchanged.
- SHA-256: English/Thai messages and article files unchanged.
- Translation keys, placeholders and article structural fields preserved.
- All 11 Lao routes returned HTTP 200; complete article bodies and no missing-message errors.
- Desktop, 768px tablet, 390px mobile: no horizontal page overflow or clipped headings/body/buttons across all 11 routes.
- Mobile Floating Chat welcome and registration text inspected; intentionally hidden Website honeypot excluded from visible clipping checks.
- OTP, chat, success and error strings reviewed against English; backend behavior unchanged.
- EN → LO switching retained the same article path.
- Existing localized renderer check passed: 30 headings preserve Unicode grapheme boundaries and all six hero renderers retain reduced-motion behavior.

## Human review and preserved exceptions

No untranslated English sentences were found in the edited user-facing resources. Technical terms, brands, URLs and IDs intentionally remain English. Unrendered historical PROOF strings and shared navigation/Visual/footer translations were preserved to avoid modifying excluded pages.

English Case Studies still says “4” representative patterns although six cards exist. This source-content inconsistency is preserved for a separate content-owner decision.

Native Lao editorial review is recommended before publication, especially preferred terminology for Evaluation/Deployment and industry-specific wording. This is not independent native-speaker approval. Article drafts and existing proposed-copy notices retain their original status.
