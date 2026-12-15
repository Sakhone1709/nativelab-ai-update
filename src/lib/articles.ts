import english from "@/content/articles/en.json";
import thai from "@/content/articles/th.json";
import lao from "@/content/articles/lo.json";

export type ArticleCategory = "technology" | "use-case" | "research" | "guide" | "industry" | "company";
export type Article = {
  slug: string;
  category: ArticleCategory;
  cover: string;
  status: "draft" | "published";
  publishedAt: string | null;
  author: { name: string; role?: string } | null;
  title: string;
  summary: string;
  takeaway: string;
  sections: { id: string; title: string; paragraphs: string[] }[];
};
export const articleCategories: ArticleCategory[] = ["technology", "use-case", "research", "guide", "industry", "company"];
export function articleLanguage(locale: string) { return locale === "lo" ? "lo" : locale === "th" ? "th" : "en"; }
export function getArticles(locale: string): Article[] {
  return (locale === "lo" ? lao : locale === "th" ? thai : english) as Article[];
}
export function getArticle(locale: string, slug: string) { return getArticles(locale).find(article => article.slug === slug); }
export function readingMinutes(article: Article, locale: string): number {
  const text = [article.summary, ...article.sections.flatMap(section => [section.title, ...section.paragraphs]), article.takeaway].join(" ");
  const words = Array.from(new Intl.Segmenter(articleLanguage(locale), { granularity: "word" }).segment(text)).filter(part => part.isWordLike).length;
  return Math.max(1, Math.ceil(words / 200));
}
