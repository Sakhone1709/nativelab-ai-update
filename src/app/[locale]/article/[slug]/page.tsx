import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ChevronRight, Clock3 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { isLocale } from "@/i18n/routing";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { ArticleCard } from "@/components/article-card";
import { ArticleShare } from "@/components/article-share";
import { getArticle, getArticles, articleLanguage, readingMinutes } from "@/lib/articles";
import { getSharedCopy } from "@/lib/site-copy";

type Props = { params: Promise<{ locale: string; slug: string }> };
export function generateStaticParams() { return getArticles("en").map(article => ({ slug: article.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = getArticle(locale, slug);
  if (!isLocale(locale) || !article) notFound();
  return { title: `${article.title} | NATIVE AI`, description: article.summary, robots: { index: article.status === "published", follow: true }, openGraph: { type: "article", title: article.title, description: article.summary, ...(article.publishedAt ? { publishedTime: article.publishedAt } : {}) } };
}
export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const article = getArticle(locale, slug);
  if (!article) notFound();
  setRequestLocale(locale);
  const [shared, t] = await Promise.all([getSharedCopy(locale), getTranslations({ locale, namespace: "Articles" })]);
  const related = getArticles(locale).filter(item => item.slug !== slug).sort((a, b) => Number(b.category === article.category) - Number(a.category === article.category)).slice(0, 3);
  return <><SiteHeader nav={shared.nav}/><main lang={articleLanguage(locale)} className="article-detail article-container">
    <nav className="article-breadcrumb" aria-label={t("back")}><Link href="/">{t("home")}</Link><ChevronRight size={13} aria-hidden="true"/><Link href="/article">{t("label")}</Link><ChevronRight size={13} aria-hidden="true"/><span aria-current="page">{article.title}</span></nav>
    <header className="article-detail-header"><span className="editorial-badge">{t(`categories.${article.category}`)}</span><h1>{article.title}</h1><p className="article-summary">{article.summary}</p><div className="editorial-meta">{article.author && <span>{article.author.name}{article.author.role && ` · ${article.author.role}`}</span>}{article.publishedAt ? <time dateTime={article.publishedAt}>{new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(article.publishedAt))}</time> : <span>{t("draft")} · {t("unpublished")}</span>}<span><Clock3 size={14} aria-hidden="true"/>{t("reading", { minutes: readingMinutes(article, locale) })}</span></div></header>
    <div className="article-detail-cover"><Image src={article.cover} alt={t("coverAlt", { title: article.title })} fill sizes="(max-width: 1200px) 100vw, 1200px" preload/></div>
    <div className="article-reading-layout"><aside className="article-toc"><nav aria-label={t("toc")}><p>{t("toc")}</p><ol>{article.sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol></nav><ArticleShare title={article.title}/></aside>
      <article className="article-prose">{article.status === "draft" && <p className="article-draft-notice">{t("draftNotice")}</p>}{article.sections.map(section => <section id={section.id} key={section.id}><h2>{section.title}</h2>{section.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}</section>)}<aside className="article-takeaway"><p>{t("takeaway")}</p><strong>{article.takeaway}</strong></aside><Link href="/article" className="article-back"><ArrowLeft size={17}/>{t("back")}</Link></article>
    </div>
    <section className="article-related"><div className="article-section-title"><h2>{t("related")}</h2><span/></div><div className="editorial-latest-grid">{related.map(item => <ArticleCard key={item.slug} article={item}/>)}</div></section>
  </main><SiteFooter footer={shared.footer}/></>;
}
