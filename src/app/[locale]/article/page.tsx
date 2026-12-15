import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { ArticleIndex } from "@/components/article-index";
import { getSharedCopy } from "@/lib/site-copy";
import { getArticles } from "@/lib/articles";
import { isLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Articles" });
  return { title: `${t("heroLead")} ${t("heroAccent")} | NATIVE AI`, description: t("intro"), robots: { index: false, follow: true } };
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const shared = await getSharedCopy(locale);
  return <><SiteHeader nav={shared.nav}/><ArticleIndex articles={getArticles(locale)}/><SiteFooter footer={shared.footer}/></>;
}
