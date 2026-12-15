import Image from 'next/image';
import {getTranslations} from 'next-intl/server';
import {ArrowRight, Mail, ScanSearch, Handshake, MessagesSquare, LifeBuoy, CalendarDays, Clock3, Users, Blocks} from 'lucide-react';
import {contactTypes} from '@/lib/analytics';
import type {ProfilePageContent} from '@/lib/profile-pages';
import type {SharedCopy} from '@/lib/site-copy';
import './contact-office-hero.css';

const topicIcons=[Mail,ScanSearch,Handshake,MessagesSquare,LifeBuoy,CalendarDays];
const statIcons=[Clock3,Users,Blocks];

export async function ContactOfficeHero({content,shared}:{content:ProfilePageContent;shared:SharedCopy}){
 const t=await getTranslations('ContactHero');
 const href=(index:number)=>`mailto:${shared.footer.email}?subject=${encodeURIComponent(`NATIVE AI — ${content.cards[index].title}`)}&body=${encodeURIComponent(content.emailTemplate||'')}`;
 return <section className="contact-office-hero" aria-labelledby="contact-office-title">
  <div className="contact-office-scene">
   <Image src="/images/contact-office-hero-v1.png" alt="" fill sizes="100vw" preload className="contact-office-photo"/>
   <div className="contact-office-shade" aria-hidden="true"/>
   <nav className="contact-office-topics" aria-label={content.cardsTitle}>
    {content.cards.map((card,index)=>{const Icon=topicIcons[index];return <a key={card.title} href={href(index)} data-contact-type={contactTypes[index]} className={`contact-office-topic topic-${index}`}><Icon size={30} strokeWidth={1.5} aria-hidden="true"/><span>{card.title}</span></a>;})}
   </nav>
  </div>
  <div className="contact-office-inner">
   <div className="contact-office-copy">
    <p className="overline text-primary">{content.kicker}</p>
    <h1 id="contact-office-title"><span>{t('titleStart')}</span>{' '}<span className="contact-office-highlight">{t('titleHighlight')}</span>{' '}<span className="contact-office-title-end">{t('titleEnd')}</span></h1>
    <p className="contact-office-description">{t('description')}</p>
    <div className="contact-office-actions">
     <a href={`mailto:${shared.footer.email}`} className="contact-office-primary"><Mail size={20} aria-hidden="true"/>{t('contactAction')}<ArrowRight size={18} aria-hidden="true"/></a>
     <a href={href(5)} data-contact-type={contactTypes[5]} className="contact-office-secondary"><CalendarDays size={20} aria-hidden="true"/>{content.cards[5].title}</a>
    </div>
   </div>
   <div className="contact-office-stats">
    {content.stats.map((stat,index)=>{const Icon=statIcons[index%3];return <div className="contact-office-stat" key={stat.label}><span className="contact-office-stat-icon"><Icon size={26} aria-hidden="true"/></span><div><p>{stat.value}</p><span>{stat.label}</span></div></div>;})}
   </div>
  </div>
 </section>;
}
