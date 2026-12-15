"use client";

import Image from "next/image";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { readingMinutes, type Article } from "@/lib/articles";

export function ArticleCard({ article, featured = false, priority = false, coverOverride }: { article: Article; featured?: boolean; priority?: boolean; coverOverride?: string }) {
  const t = useTranslations("Articles");
  const locale = useLocale();
  return <article className={`editorial-card ${featured ? "editorial-feature" : "editorial-standard"}`}>
    <Link href={`/article/${article.slug}`} className="editorial-card-link" aria-labelledby={`article-card-${article.slug}`}>
      <div className="editorial-cover">
        <Image src={coverOverride || article.cover} alt={coverOverride ? "" : t("coverAlt", { title: article.title })} fill sizes={featured ? "(max-width: 767px) 100vw, 60vw" : "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"} preload={priority} />
      </div>
      <div className="editorial-card-copy">
        <span className="editorial-badge">{t(`categories.${article.category}`)}</span>
        <div className="editorial-meta">
          {article.publishedAt ? <time dateTime={article.publishedAt}>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(article.publishedAt))}</time> : <span>{t("draft")} · {t("unpublished")}</span>}
          <span><Clock3 size={12} aria-hidden="true"/>{t("reading", { minutes: readingMinutes(article, locale) })}</span>
        </div>
        <h2 id={`article-card-${article.slug}`}>{article.title}</h2>
        {!featured && <p className="editorial-excerpt">{article.summary}</p>}
        <span className="editorial-read">{!featured && t("read")}<span className="editorial-arrow"><ArrowUpRight size={20} aria-hidden="true"/></span></span>
      </div>
    </Link>
  </article>;
}
