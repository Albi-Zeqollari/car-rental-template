import { useState } from 'react';
import { SITE } from '../config';
import { whatsappUrl } from '../format';
import { useScrolled, useScrollSpy } from '../hooks';
import type { MessageKey } from '../i18n';
import { useLang } from '../lang';
import { CarIcon, MenuIcon, WhatsAppIcon } from './Icons';
import { LanguageSwitcher } from './LanguageSwitcher';

const NAV: { href: string; key: MessageKey }[] = [
  { href: '#fleet', key: 'nav.fleet' },
  { href: '#how', key: 'nav.how' },
  { href: '#locations', key: 'nav.locations' },
  { href: '#conditions', key: 'nav.conditions' },
  { href: '#faq', key: 'nav.faq' },
  { href: '#contact', key: 'nav.contact' },
];
const SECTION_IDS = NAV.map((item) => item.href.slice(1));

export function Logo({ href = '#top' }: { href?: string }) {
  return (
    <a className="logo" href={href}>
      <span className="logo-mark">
        <CarIcon size={20} />
      </span>
      <span>
        {SITE.name}
        <small>{SITE.city}</small>
      </span>
    </a>
  );
}

export function Header() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const active = useScrollSpy(SECTION_IDS);
  const scrolled = useScrolled();

  return (
    <header className={scrolled ? 'site-header is-scrolled' : 'site-header'}>
      <div className="container header-inner">
        <Logo />
        <nav id="site-nav" className={open ? 'nav open' : 'nav'} aria-label="Main">
          {NAV.map((item) => {
            const isActive = active === item.href.slice(1);
            return (
              <a
                key={item.href}
                href={item.href}
                className={isActive ? 'is-active' : undefined}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => setOpen(false)}
              >
                {t(item.key)}
              </a>
            );
          })}
        </nav>
        <div className="header-actions">
          <LanguageSwitcher />
          <a className="btn btn-wa btn-sm hide-mobile" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={18} />
            {t('cta.whatsappShort')}
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={t('nav.menu')}
            onClick={() => setOpen((v) => !v)}
          >
            <MenuIcon />
          </button>
        </div>
      </div>
    </header>
  );
}
