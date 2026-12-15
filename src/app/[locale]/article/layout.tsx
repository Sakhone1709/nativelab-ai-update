import "@/components/articles.css";

export default function ArticleLayout({ children }: { children: React.ReactNode }) {
  return <div className="article-page">{children}</div>;
}
