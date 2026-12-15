import assert from 'node:assert/strict';
import fs from 'node:fs';

const base = process.env.SITE_URL || 'http://127.0.0.1:3013';
const categories = new Set(['technology', 'use-case', 'guide', 'research', 'industry', 'company']);
const catalogs = Object.fromEntries(['en', 'th'].map(locale => [locale, JSON.parse(fs.readFileSync(new URL(`../src/content/articles/${locale}.json`, import.meta.url), 'utf8'))]));
assert.deepEqual(catalogs.en.map(a => a.slug), catalogs.th.map(a => a.slug), 'Translations must use the same routes');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
for (const [locale, articles] of Object.entries(catalogs)) {
  const prefix = locale === 'en' ? '' : '/th';
  const headers = { cookie: `NEXT_LOCALE=${locale}`, 'Accept-Language': locale };
  const index = await fetch(`${base}${prefix}/article`, { headers });
  assert.equal(index.status, 200);
  const listing = await index.text();
  assert(!listing.includes('MISSING_MESSAGE'));
  assert.equal((listing.match(/class="editorial-card /g) || []).length, articles.length);
  assert(listing.includes(`href="${prefix}/article"`));
  for (const article of articles) {
    assert(categories.has(article.category));
    assert(fs.existsSync(new URL(`../public${article.cover}`, import.meta.url)), 'Cover must exist');
    assert(article.sections.length >= 3);
    assert.equal(new Set(article.sections.map(s => s.id)).size, article.sections.length);
    if (article.publishedAt) assert(!Number.isNaN(Date.parse(article.publishedAt)));
    const path = `${prefix}/article/${article.slug}`;
    const response = await fetch(base + path, { headers });
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert(html.includes(`<title>${escape(article.title)} | NATIVE AI</title>`), 'Localized SEO title');
    assert(html.includes('property="og:type" content="article"'));
    assert(!html.includes('MISSING_MESSAGE'));
    assert(html.includes(`href="${prefix}/article"`), 'Back navigation');
    for (const section of article.sections) {
      assert(html.includes(`id="${section.id}"`));
      assert(html.includes(`href="#${section.id}"`), 'TOC target');
      for (const paragraph of section.paragraphs) assert(html.includes(escape(paragraph)), 'Complete localized body');
    }
    if (article.status === 'draft') assert(html.includes('content="noindex, follow"'), 'Drafts should not be indexed');
    if (!article.publishedAt) assert(!/<time\b/.test(html), 'Do not invent publication dates');
    if (!article.author) assert(!html.includes('name="author"'), 'Do not invent bylines');
    assert(listing.includes(`href="${path}"`), 'Index must link to the article');
  }
  const missing = await fetch(`${base}${prefix}/article/this-article-does-not-exist`, { headers });
  assert.equal(missing.status, 404, 'Unknown slugs must return 404');
  console.log(`${locale}: index, ${articles.length} details, metadata, draft integrity, covers, TOC, and 404 passed`);
}
