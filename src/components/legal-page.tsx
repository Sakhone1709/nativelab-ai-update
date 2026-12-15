import {notFound} from "next/navigation";
import {setRequestLocale,getTranslations} from "next-intl/server";
import {isLocale} from "@/i18n/routing";
import {getSharedCopy} from "@/lib/site-copy";
import {SiteHeader,SiteFooter} from "@/components/site-chrome";
import {analyticsCopy} from '@/lib/analytics-copy';

export async function LegalPage({params,kind}:{params:Promise<{locale:string}>;kind:"privacy"|"terms"}) {
 const {locale}=await params; if(!isLocale(locale))notFound(); setRequestLocale(locale);
 const shared=await getSharedCopy(locale);const t=await getTranslations({locale,namespace:"Legal"});const copy=t.raw(kind) as {title:string;sections:[string,string][]};
 return <><SiteHeader nav={shared.nav}/><main className="mx-auto min-h-screen max-w-4xl px-5 pb-20 pt-32 sm:px-8"><h1 className="text-4xl font-semibold">{copy.title}</h1><div className="mt-10 space-y-9">{copy.sections.map(([title,body])=><section key={title}><h2 className="text-xl font-semibold text-primary">{title}</h2><p className="mt-3 text-base leading-8 text-muted-foreground">{body}</p></section>)}</div>{kind==="privacy"&&<section className="mt-9"><h2 className="text-xl font-semibold text-primary">{(analyticsCopy[locale as keyof typeof analyticsCopy]||analyticsCopy.en).title}</h2><p className="mt-3 text-base leading-8 text-muted-foreground">{(analyticsCopy[locale as keyof typeof analyticsCopy]||analyticsCopy.en).body}</p></section>}<a href="mailto:Info@nativelab.ai" className="mt-10 inline-block text-primary underline">Info@nativelab.ai</a></main><SiteFooter footer={shared.footer}/></>;
}
