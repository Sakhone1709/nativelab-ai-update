# Articles visual update

Scope: Articles index only. The Contact page and existing article detail content remain unchanged. The shared ArticleCard accepts an optional index-only cover override; related/detail cards keep their existing assets.

## Implementation

- `src/components/article-index.tsx`: laptop hero, five working category cards, search, seven category filters, result count, title/date sorting and an equal three-column catalog.
- `src/components/article-index-refresh.css`: scoped desktop/tablet/mobile styles and reduced-motion hover treatment.
- `src/components/article-card.tsx`: optional decorative cover override.
- `messages/{en,lo,th,vi,zh-CN}.json`: three localized sort labels only.
- Existing draft disclosure, content, dates, bylines, slugs, analytics privacy rules and language fallback are preserved. Undated drafts retain their existing source order under Latest; no dates are invented.

## Assets and generation prompts

All four assets were generated with the built-in image generation tool and saved in the project. Original assets were preserved. Hero reference: user-provided Articles screenshot. Images are editorial illustrations, not evidence of client projects.

### `public/articles/hero-laptop-v1.png`

Create a premium photorealistic cinematic Native AI articles hero BACKGROUND ASSET, 16:9 landscape. Reference image is composition/mood reference only. No website UI: remove navbar, all headlines, all search fields, all buttons, all category chips, ALL floating cards and panels. These will be real HTML. Keep just the dark forest-green modern glass technology office background and open dark metallic laptop on a reflective desk on right half, screen facing camera at slight three quarter angle. Laptop occupies x60-84%, bottom55-92%, complete laptop visible with comfortable margin. Screen shows an elegant dark green AI knowledge workspace with a small glowing geometric AI cube and abstract horizontal lines, no readable text except a tiny NATIVE AI brand in corner if needed. Restrained lime green #76B900 thin flowing light trails curve from left-bottom toward laptop and in a gentle orbit behind it, sparse precise glowing points. Left 45% mostly near-black #050B08 uncluttered negative space for web copy; right side richer depth and green reflections. Preserve black-and-lime enterprise aesthetic of reference, soft lighting, controlled bloom, realistic laptop and glass, no people, no robots, no watermarks. Do NOT add floating cards, article images or labels, category buttons, text blocks, logo navbar or text overlays.

### `public/articles/use-case-landscape-v1.png`

Photorealistic editorial landscape for enterprise AI use-case article cover. Lush green mountain valleys and forest, golden morning sunlight over layered distant mountains, restrained warm highlights, premium nature photography, no text, logos or people, horizontal 16:10 composition, richly detailed, believable natural colors.

### `public/articles/technology-chip-v1.png`

Photorealistic macro editorial technology article cover: a sophisticated dark graphite microprocessor with subtle luminous lime green circuitry on an enterprise motherboard, low camera three-quarter angle, sharp chip detail and shallow depth of field, black and forest green palette, controlled reflections, premium cinematic photography, no words, text, logos or watermark. Horizontal 16:10.

### `public/articles/research-leaves-v1.png`

Photorealistic editorial research article cover: fresh deep green leaves and young plant shoots in a quiet botanical research setting, beautiful natural translucent leaf veins illuminated by soft daylight, shallow depth of field and soft forest green bokeh, premium macro nature photography, no people, text, logos or watermark. Horizontal 16:10.

## Verification

- TypeScript, component ESLint and production build passed (80 generated pages).
- Browser: empty search, reset, Technology filter, title sorting and RAG article navigation verified.
- Six cards and no horizontal overflow/clipping verified at Lao 390px, Thai 768px, Vietnamese 1200px and Chinese 1440px; English desktop visually reviewed.
- Existing dev cache became inconsistent after building while the server was running. Restarted the project server and repaired its generated development manifest; application source routing was not changed.
