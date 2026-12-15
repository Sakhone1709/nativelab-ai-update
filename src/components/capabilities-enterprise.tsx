import {getTranslations} from 'next-intl/server';
import Image from 'next/image';
import {ArrowRight,ArrowDown,Database,BrainCircuit,Workflow,SlidersHorizontal,ScanSearch,ShieldCheck,ListChecks,ChartNoAxesCombined} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {SiteHeader,SiteFooter} from '@/components/site-chrome';
import {CapabilitiesMotion} from '@/components/capabilities-motion';
import {BrandHeading} from '@/components/brand-heading';
import type {ProfilePageContent} from '@/lib/profile-pages';
import type {SharedCopy,HomeCopy} from '@/lib/site-copy';
import './capabilities-enterprise.css';

const icons=[BrainCircuit,Workflow,SlidersHorizontal,ScanSearch,ShieldCheck,ChartNoAxesCombined];
const focusIcons=[Database,Workflow,ListChecks];
export async function CapabilitiesEnterprise({content,shared}:{content:ProfilePageContent;shared:SharedCopy}){
 const t=await getTranslations('CapabilitiesExperience');
 const homeFeatures=await getTranslations('Home.features');
 const features=homeFeatures.raw('items') as HomeCopy['features']['items'];
 return <main className="capabilities-enterprise page-capabilities">
  <SiteHeader nav={shared.nav}/>
  <CapabilitiesMotion>
   <section className="cap-cover" aria-labelledby="cap-title">
    <div className="cap-container cap-cover-grid">
     <div className="cap-cover-copy">
      <p className="overline">{content.kicker}</p>
      <h1 id="cap-title">{t('titleLead')} <span>{t('titleAccent')}</span></h1>
      <p className="cap-lead">{t('description')}</p>
      <div className="cap-actions"><Link className="cap-button cap-button-primary" href="/contact">{t('primary')}<ArrowRight size={18} aria-hidden="true"/></Link><a className="cap-button cap-button-secondary" href="#core-services">{t('secondary')}<ArrowDown size={17} aria-hidden="true"/></a></div>
     </div>
     <div className="cap-robot-visual" aria-hidden="true">
      <div className="cap-aurora"/>
      <Image src="/images/capabilities-robot-green-v2.png" alt="" width={1254} height={1254} sizes="(max-width: 767px) 100vw, 65vw" preload className="cap-robot-image"/>
     </div>
    </div>
    <div className="cap-container cap-focus-container"><div className="cap-focus-strip">{content.stats.map((stat,index)=>{const Icon=focusIcons[index];return <div className="cap-focus-item" key={stat.value}><Icon size={32} strokeWidth={1.7} aria-hidden="true"/><div><span>{stat.value}</span><p>{stat.label}</p></div></div>;})}</div></div>
   </section>
   <section className="cap-services cap-section cap-moved-services" id="core-services" aria-labelledby="cap-services-title">
    <div className="cap-container">
     <div data-cap-reveal><p className="overline">{homeFeatures('kicker')}</p><h2 id="cap-services-title"><BrandHeading text={homeFeatures('title')}/></h2></div>
     <div className="home-capabilities-grid cap-moved-grid mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map((feature,index)=>{const Icon=icons[index];return <article className="cap-moved-service home-capability-card group flex flex-col items-center rounded-md border border-border bg-card p-6 text-center" key={feature.title} data-cap-reveal style={{'--cap-delay':`${index%3*75}ms`} as React.CSSProperties}>
      <div className="home-capability-icon flex shrink-0 items-center justify-center text-primary"><Icon size={38} aria-hidden="true"/></div>
      <h3 className="mt-6 text-xl font-semibold text-foreground">{feature.title}</h3>
      <p className="mt-4 text-sm leading-7 text-muted-foreground">{feature.description}</p>
     </article>;})}</div>
    </div>
   </section>
   <section className="cap-delivery cap-section" aria-labelledby="cap-delivery-title">
    <div className="cap-container cap-delivery-grid">
     <div className="cap-delivery-intro" data-cap-reveal><p className="overline">{content.rowsKicker}</p><h2 id="cap-delivery-title">{t('deliveryIntro')}</h2><p>{t('deliveryBody')}</p><Link className="cap-text-link" href="/technology">{t('technology')}<ArrowRight size={17} aria-hidden="true"/></Link></div>
     <div className="cap-flow-network">
      <svg className="cap-flow-connections" aria-hidden="true"><path className="cap-flow-base" data-flow-link="0"/><path className="cap-flow-lit" data-flow-link="0" pathLength="1"/><path className="cap-flow-base" data-flow-link="1"/><path className="cap-flow-lit" data-flow-link="1" pathLength="1"/></svg>
      <ol className="cap-delivery-steps">{content.rows.map((row,index)=>{const Icon=[ScanSearch,Workflow,ShieldCheck][index];return <li className="cap-step" key={row.label} data-cap-reveal>
       <div className="cap-step-surface"><div className="cap-step-top"><span className="cap-step-marker" aria-hidden="true">0{index+1}</span><p className="cap-step-label">{row.label}</p><Icon className="cap-step-symbol" size={22} aria-hidden="true"/></div>
        <h3>{row.title}</h3><p className="cap-step-description">{row.description}</p>
       </div>
      </li>;})}</ol>
     </div>
    </div>
   </section>
   <section className="cap-closing cap-section" aria-labelledby="cap-closing-title"><div className="cap-container cap-closing-inner" data-cap-reveal><div><p className="overline">{content.ctaKicker}</p><h2 id="cap-closing-title">{content.ctaTitle}</h2><p>{content.ctaBody}</p></div><div className="cap-closing-actions"><Link className="cap-button cap-button-primary" href={content.ctaHref}>{content.ctaLabel}<ArrowRight size={18} aria-hidden="true"/></Link></div></div></section>
  </CapabilitiesMotion>
  <SiteFooter footer={shared.footer}/>
 </main>;
}
