"use client";

import { useState } from "react";
import { Copy, Check, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";

export function ArticleShare({ title }: { title: string }) {
  const t = useTranslations("Articles");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState("");
  const copy = async () => {
    const url = window.location.href;
    try { await navigator.clipboard.writeText(url); setCopied(true); setMessage(t("copied")); setFallback(""); }
    catch { setMessage(t("copyError")); setFallback(url); }
  };
  const share = async () => {
    if (!navigator.share) { await copy(); return; }
    try { await navigator.share({ title, url: window.location.href }); }
    catch (error) { if (error instanceof Error && error.name === "AbortError") return; setMessage(t("shareError")); setFallback(window.location.href); }
  };
  return <div className="article-share"><div className="article-share-buttons"><button type="button" onClick={share}><Share2 size={16}/>{t("share")}</button><button type="button" onClick={copy}>{copied ? <Check size={16}/> : <Copy size={16}/>}{t("copy")}</button></div><p role="status" aria-live="polite">{message}</p>{fallback && <input aria-label={t("linkLabel")} readOnly value={fallback} onFocus={event => event.currentTarget.select()}/>}</div>;
}
