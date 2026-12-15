import { getTranslations } from 'next-intl/server';
import {ContactOfficeHero} from '@/components/contact-office-hero';
import Image from 'next/image';
import {contactTypes} from '@/lib/analytics';
import { visualKeys, visualText, type VisualCopy } from '@/lib/visual-copy';
import { HeroAtmosphere } from "@/components/hero-atmosphere";
import { TechnologyWorkflow } from "@/components/technology-workflow";
import { CaseIntro } from "@/components/case-intro";
import { CompanyLocation } from "@/components/company-location";
import {
  ArrowRight,
  Blocks,
  Target,
  Eye,
  HeartHandshake,
  Rocket,
  Workflow,
  BrainCircuit,
  Plug,
  FileSearch,
  SlidersHorizontal,
  ScanSearch,
  Handshake,
  MessagesSquare,
  LifeBuoy,
  CalendarDays,
  PackageSearch,
  Bot,
  ShieldCheck,
  Database,
  ChartNoAxesCombined,
  Cloud,
  Clock3,
  Users,
} from "lucide-react";

import { SectionHeader, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { BrandHeading } from "@/components/brand-heading";
import { Link } from "@/i18n/navigation";
import type { ProfilePageContent } from "@/lib/profile-pages";
import type { SharedCopy } from "@/lib/site-copy";

const companyIcons = [Target, Eye, Users, ShieldCheck, HeartHandshake, Rocket] as const;
const technologyIcons = [Database, Workflow, BrainCircuit, ChartNoAxesCombined, Plug, ShieldCheck] as const;
const capabilityIcons = [Database, Workflow, SlidersHorizontal, ScanSearch, Plug, ShieldCheck] as const;
const caseIcons = [FileSearch, Workflow, ScanSearch, PackageSearch, Bot, ChartNoAxesCombined] as const;
const contactIcons = [Rocket, ScanSearch, Handshake, MessagesSquare, LifeBuoy, CalendarDays] as const;
const pageIcons = {company:companyIcons, technology:technologyIcons, capabilities:capabilityIcons, "case-studies":caseIcons, contact:contactIcons};

export async function ProfilePage({
  content,
  shared,
}: {
  content: ProfilePageContent;
  shared: SharedCopy;
}) {
  const visual = await getTranslations('Visual');
  const copy = Object.fromEntries(Object.values(visualKeys).map(key=>[key,visual(key)])) as VisualCopy;
  const v = (source: Parameters<typeof visualText>[1]) => visualText(copy,source);
  const isExternalCta = content.ctaHref.startsWith("mailto:");

  return (
    <main className={`page-${content.slug} min-h-screen bg-background text-foreground`}>
      <SiteHeader nav={shared.nav} />

      {content.slug === "contact" ? <ContactOfficeHero content={content} shared={shared}/> : <section className={`profile-hero hero-${content.slug} relative isolate overflow-hidden border-b border-border pt-16`}>
        {content.slug !== "case-studies" && content.slug !== "company" && <HeroAtmosphere kind={content.slug} />}
        {content.slug !== "company" && <div className="technical-grid absolute inset-0 -z-10 opacity-50" />}
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1.12fr_0.88fr] lg:px-10 lg:py-28">
          <div>
            <p className="overline text-primary">{content.kicker}</p>
            <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-tight text-foreground sm:text-6xl">
              <BrandHeading text={content.title} />
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              {content.description}
            </p>
            {isExternalCta ? (
              <a
                className="mt-9 inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                href={content.ctaHref}
              >
                {content.ctaLabel}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            ) : (
              <Link
                className="mt-9 inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                href={content.ctaHref}
              >
                {content.ctaLabel}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            )}
          </div>

          <div className="profile-visual">
          {content.slug === "case-studies" && <CaseIntro labels={[v('Knowledge'),v('Agents'),v('Evaluation'),v('Automation')]}/>}
          <div className="profile-stats grid gap-3">
            {content.stats.map((stat, index) => (
              <div
                className="rounded-md border border-border bg-card p-5"
                key={stat.label}
              >
                {content.slug === "technology" && (() => { const Icon = [Cloud, ShieldCheck, ChartNoAxesCombined][index % 3]; return <Icon className="technology-stat-icon" aria-hidden="true" />; })()}
                {content.slug === "contact" && (() => { const Icon = [Clock3, Users, Blocks][index % 3]; return <Icon className="contact-stat-icon" aria-hidden="true" />; })()}
                <p className="font-mono text-2xl font-semibold text-primary">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
          </div>
        </div>
        {content.slug === "company" && <div className="company-office-visual" aria-hidden="true">
          <Image src="/images/company-office-hero-v1.png" alt="" fill sizes="100vw" preload className="company-office-image" />
        </div>}
      </section>}

      <section className="border-b border-border bg-background">
        <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <SectionHeader kicker={content.kicker} title={content.cardsTitle} body={content.cardsNote} />
          <div className={`profile-system-grid ${content.slug}-profile-grid home-capabilities-grid mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
            {content.cards.map((card, index) => {
              const icons = pageIcons[content.slug];
              const Icon = icons[index % icons.length];

              const CardTag = content.slug === "contact" ? "a" : "article";
              const contactHref = content.slug === "contact" ? `mailto:${shared.footer.email}?subject=${encodeURIComponent(`NATIVE AI — ${card.title}`)}&body=${encodeURIComponent(`${card.title}\n\n${content.emailTemplate || ""}`)}` : undefined;
              return (
                <CardTag
                  data-contact-type={content.slug === "contact" ? contactTypes[index] : undefined}
                  href={contactHref}
                  className={`profile-system-card ${content.slug}-profile-card home-capability-card group flex flex-col items-center rounded-md border border-border bg-card p-6 text-center`}
                  key={card.title}


                >
                  <div className="home-capability-icon flex shrink-0 items-center justify-center text-primary">
                    <Icon aria-hidden="true" className="h-10 w-10" />
                  </div>
                  <p className="mt-7 font-mono text-xs font-semibold uppercase text-primary">
                    {card.eyebrow}
                  </p>
                  <h2 className="mt-3 text-xl font-semibold text-foreground">
                    {card.title}
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">
                    {card.description}
                  </p>

                  {content.slug === "case-studies" && <p className="profile-case-badge mt-auto pt-5 text-xs text-primary">{content.illustrativeLabel}</p>}
                  {content.slug === "contact" && <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-primary">{card.action}<ArrowRight aria-hidden="true" size={16}/></span>}
                </CardTag>
              );
            })}
          </div>
        </div>
      </section>

      {content.slug === "technology" && <section id="technology-workflow" className="case-workflow-section border-b border-border bg-background">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <TechnologyWorkflow />
        </div>
      </section>}

      <section className="border-b border-border bg-muted">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.65fr_1.35fr] lg:px-10 lg:py-28">
          <SectionHeader kicker={content.rowsKicker} title={content.rowsTitle} />
          <div className="overflow-hidden rounded-md border border-border bg-background">
            {content.rows.map((row) => (
              <article
                className="grid gap-5 border-b border-border p-6 last:border-b-0 sm:grid-cols-[7rem_1fr]"
                key={row.title}


              >
                <p className="font-mono text-sm font-semibold text-primary">
                  {row.label}
                </p>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {row.title}
                  </h2>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
                    {row.description}
                  </p>

                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 rounded-md border border-border bg-background p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="overline text-primary">{content.ctaKicker}</p>
            <h2 className="mt-4 max-w-2xl text-3xl font-semibold text-foreground">
              {content.ctaTitle}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
              {content.ctaBody}
            </p>
            {content.slug === "contact" && <div className="mt-5 max-w-2xl space-y-3 text-sm leading-7 text-muted-foreground">{content.proof?.map(item=><p key={item.title}><strong className="text-foreground">{item.sector}: {item.title}.</strong> {item.description} {item.outcome}</p>)}</div>}
          </div>
          {isExternalCta ? (
            <a
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href={content.ctaHref}
            >
              {content.ctaLabel}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          ) : (
            <Link
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href={content.ctaHref}
            >
              {content.ctaLabel}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          )}
        </div>
      </section>

      {content.slug === "company" && <CompanyLocation />}
      <SiteFooter footer={shared.footer} />
    </main>
  );
}
