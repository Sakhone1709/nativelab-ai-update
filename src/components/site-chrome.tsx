"use client";



import { useEffect, useRef } from "react";

import { useTranslations } from "next-intl";

import { Menu } from "lucide-react";

import { usePathname } from "@/i18n/navigation";

import {

  Mail,

  MapPin,

  Phone,

  X,

} from "lucide-react";



import { LanguageSwitcher } from "@/components/language-switcher";

import { BrandHeading } from "@/components/brand-heading";

import { Link } from "@/i18n/navigation";

import type { FooterCopy, NavCopy, SocialLink } from "@/lib/site-copy";



export function BrandMark({className="h-9 w-9",uid="bm"}:{className?:string;uid?:string}) {

  return <svg aria-hidden="true" className={className} data-brand-id={uid} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><image href="/brand/native-ai-symbol.svg" width="100" height="100"/></svg>;

}



export function Wordmark({className=""}:{className?:string}) {

  return <span className={className}><img src="/brand/native-ai-wordmark.svg" alt="NATIVE AI" width="128" height="18" className="native-ai-wordmark"/></span>;

}



function SocialIcon({ icon }: { icon: SocialLink["icon"] }) {
  if (icon === "github") return <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="#f0f6fc"><path d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23A11.5 11.5 0 0 1 12 6.1c1.02 0 2.04.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.49 5.93.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .3z"/></svg>;


  return <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24">

    {icon === "facebook" ? <><circle cx="12" cy="12" r="11" fill="#1877F2"/><path fill="white" d="M13.7 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H17V4.9c-.3 0-1.4-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3h2.8v8z"/></> : icon === "youtube" ? <><path fill="#FF0000" d="M23 7s-.2-1.7-.9-2.4c-.9-.9-1.9-.9-2.4-1C16.4 3.4 12 3.4 12 3.4s-4.4 0-7.7.2c-.5.1-1.5.1-2.4 1C1.2 5.3 1 7 1 7s-.2 2-.2 4v2c0 2 .2 4 .2 4s.2 1.7.9 2.4c.9.9 2.1.9 2.7 1 2 .2 7.4.2 7.4.2s4.4 0 7.7-.2c.5-.1 1.5-.1 2.4-1 .7-.7.9-2.4.9-2.4s.2-2 .2-4v-2c0-2-.2-4-.2-4z"/><path fill="white" d="m9.5 8 6.5 4-6.5 4z"/></> : <><path fill="#25F4EE" d="M15 2h3c.3 2.5 1.6 4 4 4.4v3c-1.6 0-3-.5-4-1.3v8.1a6.2 6.2 0 1 1-6.7-6.2v3.2a3 3 0 1 0 3.7 3z"/><path fill="#FE2C55" transform="translate(-1 1)" d="M15 2h3c.3 2.5 1.6 4 4 4.4v3c-1.6 0-3-.5-4-1.3v8.1a6.2 6.2 0 1 1-6.7-6.2v3.2a3 3 0 1 0 3.7 3z"/><path fill="white" d="M14.5 2.5H17c.3 2.5 1.6 4 4 4.4v2c-1.6 0-3-.5-4-1.3v8.6a5.7 5.7 0 1 1-6.7-5.6v2.6a3 3 0 1 0 4.2 2.8z"/></>}

  </svg>;

}



export function SectionHeader({

  kicker,

  title,

  body,

}: {

  kicker: string;

  title: string;

  body?: string;

}) {

  return (

    <div className="max-w-3xl">

      <p className="overline text-primary">{kicker}</p>

      <h2 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">

        <BrandHeading text={title} />

      </h2>

      {body ? (

        <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">

          {body}

        </p>

      ) : null}

    </div>

  );

}



export function SiteHeader({ nav }: { nav: NavCopy }) {

  const pathname = usePathname();

  const t = useTranslations("Navigation");

  const dialog = useRef<HTMLDialogElement>(null);

  const trigger = useRef<HTMLButtonElement>(null);

  const close = () => { dialog.current?.close(); trigger.current?.focus(); };

  useEffect(() => {

    const element = dialog.current;

    if (!element) return;

    const restore = () => { document.body.style.overflow = ""; };

    element.addEventListener("close", restore);

    return () => { restore(); element.removeEventListener("close", restore); };

  }, []);

  const navLinks = [

    { href: "/", label: nav.home },

    { href: "/company", label: nav.company },

    { href: "/capabilities", label: nav.capabilities },

    { href: "/technology", label: nav.technology },

    { href: "/case-studies", label: nav.caseStudies },
    { href: "/article", label: nav.article },

  ] as const;



  return (

    <header className="fixed inset-x-0 top-0 z-40 border-b border-border/80 bg-background/82 backdrop-blur-md">

      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">

        <Link

          className="group flex items-center gap-2.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"

          href="/"

        >

          <BrandMark

            className="h-9 w-9 transition-transform duration-200 group-hover:scale-105"

            uid="hdr"

          />

          <Wordmark className="text-[15px]" />

        </Link>

        <nav

          aria-label={t("primary")}

          className="hidden items-center gap-6 lg:flex"

        >

          {navLinks.map((link) => (

            <Link

              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"

              aria-current={(pathname === link.href || (link.href === "/article" && pathname.startsWith("/article/"))) ? "page" : undefined}

              href={link.href}

              key={link.href}

            >

              {link.label}

            </Link>

          ))}

        </nav>

        <div className="flex items-center gap-3">

          <Link

            className="hidden min-h-11 items-center justify-center rounded-md border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:inline-flex"

            href="/contact"

          >

            {nav.contact}

          </Link>

          <LanguageSwitcher />

          <button ref={trigger} type="button" className="menu-trigger lg:hidden" aria-label={t("openMenu")} aria-haspopup="dialog" onClick={() => { dialog.current?.showModal(); document.body.style.overflow = "hidden"; }}><Menu aria-hidden="true" size={21} /></button>

        </div>

      </div>

      <dialog ref={dialog} className="mobile-drawer" aria-label={t("primary")} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>

        <div className="drawer-content">

          <div className="flex items-center justify-between"><Wordmark /><button type="button" autoFocus className="menu-trigger" aria-label={t("closeMenu")} onClick={close}><X aria-hidden="true" /></button></div>

          <nav aria-label={t("primary")} className="mt-12 flex flex-col">{[...navLinks, { href: "/contact", label: nav.contact }].map(link => <Link key={link.href} href={link.href} aria-current={(pathname === link.href || (link.href === "/article" && pathname.startsWith("/article/"))) ? "page" : undefined} onClick={close} className="drawer-link">{link.label}</Link>)}</nav>

        </div>

      </dialog>

    </header>

  );

}



export function SiteFooter({ footer }: { footer: FooterCopy }) {

  const nav = useTranslations("Home.nav");

  const t = useTranslations("Footer");

  const links = [["/", "home"], ["/company", "company"], ["/capabilities", "capabilities"], ["/technology", "technology"], ["/case-studies", "caseStudies"]] as const;

  return <footer className="site-footer border-t border-border bg-background" id="contact">

    <div className="footer-columns mx-auto w-full max-w-7xl">

      <div><Link href="/" className="footer-brand inline-flex items-center gap-3" aria-label="NATIVE AI"><BrandMark className="h-12 w-12" uid="ftr"/><Wordmark/></Link><p className="mt-5 max-w-64 text-sm leading-7 text-muted-foreground">{footer.company}</p></div>

      <div><h2 className="footer-title">{t("navigation")}</h2><nav aria-label={t("navigation")} className="mt-5 flex flex-col items-start gap-3">{links.map(([href,key])=><Link key={href} href={href} className="footer-link">{nav(key)}</Link>)}</nav></div>

      <div><h2 className="footer-title">{footer.contactTitle}</h2><div className="mt-5 flex flex-col gap-5">

        <a className="footer-contact footer-link" href={`mailto:${footer.email}`}><Mail aria-hidden="true"/><span><span className="footer-label">{footer.emailLabel}</span>{footer.email}</span></a>

        <a className="footer-contact footer-link" href={footer.phoneHref}><Phone aria-hidden="true"/><span><span className="footer-label">{footer.phoneLabel}</span>{footer.phone}</span></a>

        <a className="footer-contact footer-link" href={footer.addressHref} target="_blank" rel="noopener noreferrer"><MapPin aria-hidden="true"/><span><span className="footer-label">{footer.addressLabel}</span>{footer.address}</span></a>

      </div></div>

      <div><h2 className="footer-title">{footer.socialTitle}</h2><div className="mt-5 flex gap-3">{footer.socials.map(social=>social.href ? <a className="footer-social" key={social.icon} aria-label={social.label} href={social.href} target="_blank" rel="noopener noreferrer"><SocialIcon icon={social.icon}/></a> : <span className="footer-social" key={social.icon} role="img" aria-label={`${social.label} — ${t("unavailable")}`} title={`${social.label} — ${t("unavailable")}`}><SocialIcon icon={social.icon}/></span>)}</div>{footer.socials.some(s=>!s.href)&&<p className="mt-4 text-xs leading-6 text-muted-foreground">{footer.socials.filter(s=>!s.href).map(s=>s.label).join(", ")} — {t("unavailable")}</p>}</div>

    </div>

    <div className="border-t border-border"><div className="footer-bottom mx-auto flex w-full max-w-7xl flex-col gap-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} NATIVE AI. {t("rights")}</p><div className="flex flex-wrap gap-6"><Link className="footer-link" href="/privacy-policy">{t("privacy")}</Link><Link className="footer-link" href="/terms-of-service">{t("terms")}</Link></div></div></div>

  </footer>;

}

