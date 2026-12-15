# Article publication workflow

The Article page is available at `/article` and `/th/article`, with a dedicated route for each slug. Existing navigation now includes Article.

## Content

- English: `src/content/articles/en.json`
- Thai: `src/content/articles/th.json`
- Interface translations: `Articles` in `messages/*.json`
- Covers: original, lightweight SVG illustrations in `public/articles/`

The six starter articles are original **editorial drafts**, not verified client stories, published research results, or approved company announcements. No bylines or publication dates have been invented. Both the listing and detail pages mark them as drafts; draft detail pages and the starter listing are `noindex, follow`.

Other site languages currently display the English article edition inside a correctly marked `lang="en"` content region; English and Thai articles are fully localized. Header and footer retain the selected site language.

## Publishing approved content

Review the content in both language files. Supply a verified author object (`name`, optional `role`), an actual ISO publication timestamp in `publishedAt`, and change `status` from `draft` to `published` only after approval. Dates and bylines render only when supplied. Published detail pages become indexable. When the editorial collection is ready for public indexing, update the index page robots setting in `src/app/[locale]/article/page.tsx`.

Keep matching slugs, category IDs, and section IDs across translations. Reading time is estimated from the localized text using word segmentation. Category and keyword filtering search the current edition's title, summary, and category.

No CMS, email subscription service, or external publishing account is required. Share uses the browser's native share feature when available, otherwise copy-link with a selectable fallback. Rebuild after editing content.
