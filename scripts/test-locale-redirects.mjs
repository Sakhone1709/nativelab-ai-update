import assert from 'node:assert/strict';

const base = process.env.SITE_URL || 'http://localhost:3000';
const pages = ['', 'company', 'capabilities', 'technology', 'case-studies', 'contact', 'article', 'article/practical-rag-guide'];
const locales = ['en', 'th', 'lo', 'vi', 'zh-CN'];

async function follow(path, headers = {}) {
  let url = new URL(path, base);
  const seen = new Set();
  for (let redirects = 0; redirects <= 3; redirects++) {
    assert(!seen.has(url.href), `Redirect loop: ${url.href}`);
    seen.add(url.href);
    const response = await fetch(url, { redirect: 'manual', headers });
    const location = response.headers.get('location');
    if (response.status < 300 || response.status >= 400 || !location) return { response, url };
    url = new URL(location, url);
    assert.equal(url.origin, new URL(base).origin, 'Local redirects should retain the host');
  }
  assert.fail(`Too many redirects: ${path}`);
}

for (const locale of locales) {
  for (const page of pages) {
    const path = `/${locale === 'en' ? '' : locale + '/'}${page}`;
    const { response } = await follow(path, { cookie: `NEXT_LOCALE=${locale}`, 'Accept-Language': locale });
    assert.equal(response.status, 200, path);
    assert((await response.text()).includes(`lang="${locale}"`), path);
  }
  console.log(`${locale}: all ${pages.length} routes load without redirect loops`);
}
for (const cookie of ['en', 'th', 'invalid', 'ja', 'zh']) {
  const { response } = await follow('/capabilities', { cookie: `NEXT_LOCALE=${cookie}` });
  assert.equal(response.status, 200);
}
for (const [path, target] of [['/en/capabilities?test=1', '/capabilities?test=1'], ['/zh/capabilities?test=1', '/zh-CN/capabilities?test=1'], ['/ja/capabilities?test=1', '/vi/capabilities?test=1']]) {
  const { response, url } = await follow(path);
  assert.equal(response.status, 200);
  assert.equal(url.pathname + url.search, target);
}
const rsc = await follow('/capabilities', { RSC: '1', 'Next-Url': '/' });
assert.equal(rsc.response.status, 200, 'Client-side navigation must load');
const missing = await follow('/this-page-does-not-exist');
assert.equal(missing.response.status, 404);
console.log('Existing/invalid/legacy cookies, query strings, RSC navigation, and 404 passed');
