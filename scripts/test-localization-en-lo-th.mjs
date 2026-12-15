import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {IntlMessageFormat}=require('intl-messageformat');
const catalogs=Object.fromEntries(['en','lo','th'].map(l=>[l,JSON.parse(fs.readFileSync(`messages/${l}.json`,'utf8'))]));
function leaves(value,path='') {
  if(value&&typeof value==='object')return Object.assign({},...Object.entries(value).map(([k,v])=>leaves(v,path?`${path}.${k}`:k)));
  return {[path]:value};
}
const english=leaves(catalogs.en);
const untranslatedAllowed=new Set(['Home.stats.0.value','Home.footer.address','Profiles.capabilities.stats.0.value','Profiles.technology.stats.0.value','Visual.multimodal','Visual.agent']);
for(const [locale,catalog]of Object.entries(catalogs)) {
 const flat=leaves(catalog);
 assert.deepEqual(Object.keys(flat).sort(),Object.keys(english).sort(),`${locale}: key parity`);
 for(const [key,text]of Object.entries(flat)) {
  assert.equal(typeof text,'string',`${locale}:${key}`);assert(text.trim(),`${locale}:${key}: empty`);
  assert(!text.includes('\uFFFD'),`${locale}:${key}: invalid Unicode`);
  const vars=s=>[...s.matchAll(/\{(\w+)[},]/g)].map(m=>m[1]).sort();
  assert.deepEqual(vars(text),vars(english[key]),`${locale}:${key}: interpolation variables`);
  if(vars(text).length)new IntlMessageFormat(text,locale).format(Object.fromEntries(vars(text).map(k=>[k,k==='count'||k==='minutes'?2:'sample'])));
  if(locale!=='en' && text===english[key] && /[a-z]{3}/i.test(text) && !/Href|slug|icon|socials|@|https?:|mailto:|tel:/.test(key+text))assert(untranslatedAllowed.has(key),`${locale}:${key}: unintended English fallback`);
  if(locale==='lo')assert(!/[\u0E00-\u0E7F]/.test(text),`${key}: Thai script in Lao`);
 }
 assert.equal(catalog.Home.stats[0].value,'VPC / On-prem');
 assert.equal(catalog.Visual.multimodal,'Multimodal');
 const articles=JSON.parse(fs.readFileSync(`src/content/articles/${locale}.json`,'utf8'));
 const originals=JSON.parse(fs.readFileSync('src/content/articles/en.json','utf8'));
 assert.deepEqual(articles.map(a=>a.slug),originals.map(a=>a.slug));
 articles.forEach((a,i)=>{assert.equal(a.status,originals[i].status);assert.equal(a.publishedAt,originals[i].publishedAt);assert.deepEqual(a.author,originals[i].author);assert.deepEqual(a.sections.map(s=>s.id),originals[i].sections.map(s=>s.id));assert.equal(a.sections.length,3);for(const text of [a.title,a.summary,a.takeaway,...a.sections.flatMap(s=>[s.title,...s.paragraphs])]){assert(text.trim());if(locale!=='en')assert(new RegExp(locale==='lo'?'[\\u0E80-\\u0EFF]':'[\\u0E00-\\u0E7F]').test(text));}});
}
const catalogModule={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/i18n/catalog.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports:catalogModule.exports});
const merged=catalogModule.exports.mergeCatalog({a:'Fallback',items:[{title:'Default',body:'Body'}]},{a:'',items:[{title:'Translated'}]});
assert.equal(merged.a,'Fallback');assert.equal(merged.items[0].title,'Translated');assert.equal(merged.items[0].body,'Body');
console.log(`PASS: ${Object.keys(english).length} matching keys × 3 locales, ICU variables, English leak checks, Lao script, protected labels, 18 full articles, safe leaf/array fallback.`);
if(process.env.SITE_URL){
 const base=process.env.SITE_URL;
 const detailPaths=JSON.parse(fs.readFileSync('src/content/articles/en.json','utf8')).map(a=>'/article/'+a.slug);
 for(const locale of ['en','lo','th'])for(const path of ['', '/company','/capabilities','/technology','/case-studies','/article','/contact','/privacy-policy','/terms-of-service',...detailPaths]){
  const route=(locale==='en'?'':`/${locale}`)+path||'/';const r=await fetch(base+route);assert.equal(r.status,200,route);const html=await r.text();assert(html.includes(`lang="${locale}"`),route);assert(!/MISSING_MESSAGE|INVALID_MESSAGE/.test(html),route);const expected=path.startsWith('/article/')?JSON.parse(fs.readFileSync(`src/content/articles/${locale}.json`,'utf8')).find(a=>a.slug===path.slice(9)).title:path==='/privacy-policy'?catalogs[locale].Legal.privacy.title:path==='/terms-of-service'?catalogs[locale].Legal.terms.title:path==='/article'?catalogs[locale].Articles.heroLead:path?catalogs[locale].Profiles[path.slice(1)].cardsTitle:catalogs[locale].Home.hero.panelLabel;assert(html.includes(expected),`${route}: localized content`);
 }
 console.log('PASS: 45 localized page responses including article detail and legal pages.');
}
