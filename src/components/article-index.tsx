"use client";
import {useMemo,useRef,useState} from 'react';
import Image from 'next/image';
import {Search,ArrowRight,X,LayoutGrid,Settings,ChartNoAxesCombined,FileText,BookOpen,Building2,Users,SlidersHorizontal} from 'lucide-react';
import {useLocale,useTranslations} from 'next-intl';
import {trackAnalytics} from '@/lib/analytics';
import {ArticleCard} from '@/components/article-card';
import {articleCategories,articleLanguage,type Article} from '@/lib/articles';
import './article-index-refresh.css';
const categoryIcons=[LayoutGrid,Settings,ChartNoAxesCombined,FileText,BookOpen,Building2,Users];
const heroTopics=['use-case','guide','research','industry','technology'] as const;
const heroIcons=[ChartNoAxesCombined,BookOpen,FileText,Building2,Settings];
const heroCovers=['/articles/use-case-landscape-v1.png','/articles/architecture.svg','/articles/research-leaves-v1.png','/articles/studio.svg','/articles/technology-chip-v1.png'];
const indexCovers:Partial<Record<Article['category'],string>>={'use-case':heroCovers[0],research:heroCovers[2],technology:heroCovers[4]};
export function ArticleIndex({articles}:{articles:Article[]}){
 const t=useTranslations('Articles'),locale=useLocale();
 const [query,setQuery]=useState(''),[category,setCategory]=useState('all'),[sort,setSort]=useState('recent');
 const input=useRef<HTMLInputElement>(null),results=useRef<HTMLDivElement>(null);
 const filtered=useMemo(()=>{
  const needle=query.normalize('NFKC').trim().toLocaleLowerCase();
  const matching=articles.filter(article=>(category==='all'||article.category===category)&&`${article.title} ${article.summary} ${article.category} ${t(`categories.${article.category}`)}`.normalize('NFKC').toLocaleLowerCase().includes(needle));
  return sort==='title'?[...matching].sort((a,b)=>a.title.localeCompare(b.title,locale)):[...matching].sort((a,b)=>(b.publishedAt?Date.parse(b.publishedAt):0)-(a.publishedAt?Date.parse(a.publishedAt):0));
 },[articles,query,category,sort,locale,t]);
 const showResults=()=>{results.current?.focus({preventScroll:true});results.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
 const reset=()=>{setQuery('');setCategory('all');input.current?.focus();};
 return <main className="article-index-refreshed" lang={articleLanguage(locale)}>
  <section className="article-hero">
   <div className="article-hero-background" aria-hidden="true"><Image src="/articles/hero-laptop-v1.png" alt="" fill sizes="100vw" preload/><div/></div>
   <div className="article-container article-hero-grid">
    <div>
     <p className="overline">{t('label')}</p>
     <h1>{t('heroLead')}<br/><span>{t('heroAccent')}</span></h1>
     <p className="article-hero-description">{t('intro')}</p>
     <form role="search" className="article-search" onSubmit={event=>{event.preventDefault();if(query.trim())trackAnalytics('article_search');showResults();}}>
      <Search size={20} aria-hidden="true"/>
      <input ref={input} type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder={t('search')} aria-label={t('searchLabel')} autoComplete="off" maxLength={200}/>
      {query&&<button type="button" className="article-search-clear" aria-label={t('clear')} onClick={()=>{setQuery('');input.current?.focus();}}><X size={17}/></button>}
      <button type="submit" className="article-search-submit" aria-label={t('submit')}><ArrowRight size={20}/></button>
     </form>
    </div>
    <nav className="article-hero-topics" aria-label={t('filterLabel')}>
     {heroTopics.map((key,index)=>{const Icon=heroIcons[index];return <button type="button" key={key} className={`article-hero-topic hero-topic-${index}`} aria-pressed={category===key} onClick={()=>{setCategory(key);showResults();}}><span><Icon size={20} aria-hidden="true"/>{t(`categories.${key}`)}</span><Image src={heroCovers[index]} alt="" width={160} height={80}/></button>;})}
    </nav>
   </div>
  </section>
  <section className="article-container article-browser" aria-label={t('label')}>
   <div className="article-browser-toolbar">
    <div className="article-categories" role="group" aria-label={t('filterLabel')}>
     {['all',...articleCategories].map((key,index)=>{const Icon=categoryIcons[index];return <button type="button" key={key} aria-pressed={category===key} onClick={()=>setCategory(key)}><Icon size={18} aria-hidden="true"/>{t(`categories.${key}`)}</button>;})}
    </div>
    <div className="article-browser-options"><p className="article-result-count" role="status" aria-live="polite">{t('results',{count:filtered.length})}</p><label className="article-sort"><SlidersHorizontal size={17} aria-hidden="true"/><span className="sr-only">{t('sortLabel')}</span><select aria-label={t('sortLabel')} value={sort} onChange={event=>setSort(event.target.value)}><option value="recent">{t('sortRecent')}</option><option value="title">{t('sortTitle')}</option></select></label></div>
   </div>
   <p className="article-draft-notice">{t('draftNotice')}</p>
   {!['en','lo','th'].includes(locale)&&<p className="article-draft-notice">{t('englishEdition')}</p>}
   <div ref={results} tabIndex={-1} className="article-results">
    {filtered.length?<div className="article-catalog-grid">{filtered.map((article,index)=><ArticleCard key={article.slug} article={article} coverOverride={indexCovers[article.category]} priority={index===0}/>)}</div>:<div className="article-empty"><Search size={30} aria-hidden="true"/><h2>{t('emptyTitle')}</h2><p>{t('emptyBody')}</p><button type="button" onClick={reset}>{t('reset')}<ArrowRight size={16}/></button></div>}
   </div>
  </section>
 </main>;
}
