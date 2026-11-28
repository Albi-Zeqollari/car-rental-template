import { useState } from 'react';
import { SITE } from '../config';
import { formatEur, pageHref, whatsappUrl } from '../format';
import { useInterval, usePrefersReducedMotion } from '../hooks';
import type { MessageKey } from '../i18n';
import { useLang } from '../lang';
import { DemoOnly } from './Demo';
import { CheckIcon, ClockIcon, PhoneIcon, PinIcon, WhatsAppIcon } from './Icons';
import { Reveal } from './Motion';

// ---------- Why us ----------

const REASONS: { title: MessageKey; desc: MessageKey }[] = [
  { title: 'why.1.title', desc: 'why.1.desc' },
  { title: 'why.2.title', desc: 'why.2.desc' },
  { title: 'why.3.title', desc: 'why.3.desc' },
  { title: 'why.4.title', desc: 'why.4.desc' },
];

export function WhyUs() {
  const { t } = useLang();
  return (
    <section className="section section-dark" id="why">
      <div className="container">
        <Reveal>
          <h2>{t('why.title', { name: SITE.name })}</h2>
        </Reveal>
        <ul className="why-grid">
          {REASONS.map((r, i) => (
            <Reveal as="li" key={r.title} delay={i * 90} className="why-item">
              <span className="check-badge">
                <CheckIcon />
              </span>
              <div>
                <h3>{t(r.title)}</h3>
                <p>{t(r.desc)}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------- How it works ----------

const STEPS: { title: MessageKey; desc: MessageKey }[] = [
  { title: 'how.1.title', desc: 'how.1.desc' },
  { title: 'how.2.title', desc: 'how.2.desc' },
  { title: 'how.3.title', desc: 'how.3.desc' },
  { title: 'how.4.title', desc: 'how.4.desc' },
];

export function HowItWorks() {
  const { t } = useLang();
  return (
    <section className="section" id="how">
      <div className="container">
        <Reveal>
          <h2>{t('how.title')}</h2>
        </Reveal>
        <ol className="steps">
          {STEPS.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 110} className="step">
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{t(step.title)}</h3>
              <p>{t(step.desc)}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ---------- Locations ----------

export function Locations() {
  const { t, lang } = useLang();
  return (
    <section className="section section-tint" id="locations">
      <div className="container">
        <Reveal>
          <h2>{t('locations.title')}</h2>
          <p className="section-lead">{t('locations.subtitle')}</p>
        </Reveal>
        <ul className="places">
          {SITE.locations.map((l, i) => (
            <Reveal as="li" key={l.id} delay={i * 60} className="place">
              <span className="place-icon">
                <PinIcon />
              </span>
              <span className="place-name">{t(`loc.${l.id}`)}</span>
              <span className={l.fee === 0 ? 'place-fee is-free' : 'place-fee'}>
                {l.fee === 0 ? t('locations.free') : t('locations.fee', { amount: formatEur(l.fee, lang) })}
              </span>
            </Reveal>
          ))}
        </ul>
        <p className="after-hours">
          <ClockIcon />{' '}
          {t('locations.afterHours', {
            open: SITE.officeHours.open,
            close: SITE.officeHours.close,
            fee: formatEur(SITE.afterHoursFee, lang),
          })}
        </p>
        <DemoOnly>
          <p className="demo-note">{t('locations.demoNote')}</p>
        </DemoOnly>
      </div>
    </section>
  );
}

// ---------- Conditions + FAQ ----------

const FAQ: { q: MessageKey; a: MessageKey }[] = [
  { q: 'faq.1.q', a: 'faq.1.a' },
  { q: 'faq.2.q', a: 'faq.2.a' },
  { q: 'faq.3.q', a: 'faq.3.a' },
  { q: 'faq.4.q', a: 'faq.4.a' },
  { q: 'faq.5.q', a: 'faq.5.a' },
  { q: 'faq.6.q', a: 'faq.6.a' },
];

export function ConditionsAndFaq() {
  const { t, lang } = useLang();
  const minDeposit = Math.min(SITE.fullCoverDeposit, ...SITE.cars.map((c) => c.deposit));
  const conditions = [
    t('cond.age', { min: SITE.minAge, young: SITE.youngDriverUnder }),
    t('cond.licence', { years: SITE.licenceYears }),
    t('cond.deposit', { min: formatEur(minDeposit, lang) }),
    t('cond.fuel'),
    t('cond.km'),
    t('cond.cancel', { h: SITE.freeCancellationHours }),
    t('cond.day', { grace: SITE.graceMinutes }),
  ];
  return (
    <section className="section" id="conditions">
      <div className="container faq-grid">
        <Reveal as="aside" className="rules">
          <h2>{t('conditions.title')}</h2>
          <ul>
            {conditions.map((c) => (
              <li key={c}>
                <CheckIcon size={16} /> {c}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={100}>
          <h2 id="faq">{t('faq.title')}</h2>
          <div className="faq">
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>{t(item.q)}</summary>
                <p>{t(item.a)}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------- Reviews ----------

/*
 * SAMPLE reviews, clearly labelled. In production show the company's real
 * Google reviews (with permission) or link to its profile.
 * Never publish invented reviews as real ones.
 */
const REVIEWS: { text: MessageKey; author: MessageKey }[] = [
  { text: 'reviews.1.text', author: 'reviews.1.author' },
  { text: 'reviews.2.text', author: 'reviews.2.author' },
  { text: 'reviews.3.text', author: 'reviews.3.author' },
];

export function Reviews() {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = REVIEWS.length;
  const go = (i: number) => setIndex((i + n) % n);
  useInterval(() => go(index + 1), 6000, paused || reduced);

  return (
    <section className="section section-tint" id="reviews">
      <div className="container container-mid">
        <Reveal>
          <h2>{t('reviews.title')}</h2>
        </Reveal>
        <Reveal delay={100}>
          <div
            className="carousel"
            aria-roledescription="carousel"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div className="carousel-viewport" aria-live={paused ? 'polite' : 'off'}>
              <ul className="carousel-track" style={{ transform: `translateX(-${index * 100}%)` }}>
                {REVIEWS.map((r, i) => (
                  <li key={r.text} className="carousel-slide" aria-hidden={i !== index}>
                    <figure className="review">
                      <span className="sample-badge">{t('reviews.sample')}</span>
                      <p className="stars" aria-hidden="true">
                        ★★★★★
                      </p>
                      <blockquote>{t(r.text)}</blockquote>
                      <figcaption className="muted">{t(r.author)}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
            <div className="carousel-controls">
              <button type="button" className="round-btn" aria-label={t('reviews.prev')} onClick={() => go(index - 1)}>
                ‹
              </button>
              <div className="dots" role="group">
                {REVIEWS.map((r, i) => (
                  <button
                    key={r.text}
                    type="button"
                    className="dot"
                    aria-pressed={i === index}
                    aria-label={t('reviews.goto', { n: i + 1 })}
                    onClick={() => go(i)}
                  />
                ))}
              </div>
              <button type="button" className="round-btn" aria-label={t('reviews.next')} onClick={() => go(index + 1)}>
                ›
              </button>
            </div>
          </div>
        </Reveal>
        <DemoOnly>
          <p className="demo-note">{t('reviews.demoNote')}</p>
        </DemoOnly>
      </div>
    </section>
  );
}

// ---------- Contact, footer, sticky actions ----------

export function Contact() {
  const { t } = useLang();
  return (
    <section className="section" id="contact">
      <div className="container contact">
        <Reveal>
          <h2>{t('contact.title')}</h2>
          <p className="section-lead">{t('contact.subtitle')}</p>
          <div className="contact-buttons">
            <a className="btn btn-wa btn-lg" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> {t('cta.whatsapp')}
            </a>
            <a className="btn btn-ghost btn-lg" href={`tel:${SITE.phoneHref}`}>
              <PhoneIcon /> {SITE.phoneDisplay}
            </a>
          </div>
        </Reveal>
        <Reveal as="aside" delay={100} className="contact-info">
          <dl>
            <div>
              <dt>{t('contact.address')}</dt>
              <dd>
                <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">
                  {SITE.address}
                </a>
              </dd>
            </div>
            <div>
              <dt>{t('contact.hours')}</dt>
              <dd>
                {SITE.officeHours.open}–{SITE.officeHours.close}
              </dd>
            </div>
            <div>
              <dt>{t('contact.phone')}</dt>
              <dd>
                <a href={`tel:${SITE.phoneHref}`}>{SITE.phoneDisplay}</a>
              </dd>
            </div>
            <div>
              <dt>{t('contact.email')}</dt>
              <dd>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  const { t, lang } = useLang();
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p>
          © {new Date().getFullYear()} {SITE.name}. {t('footer.rights')}
        </p>
        <p>
          <a href={pageHref('privacy.html', lang)}>{t('footer.privacy')}</a> · {t('footer.noCookies')}
        </p>
      </div>
    </footer>
  );
}

export function StickyActions() {
  const { t } = useLang();
  return (
    <>
      <a className="wa-float" href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label={t('cta.float')} title={t('cta.float')}>
        <WhatsAppIcon size={28} />
      </a>
      <div className="mobile-bar">
        <a className="btn btn-primary" href="#fleet">
          {t('cta.showCars')}
        </a>
        <a className="btn btn-wa" href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label={t('cta.float')}>
          <WhatsAppIcon size={20} />
        </a>
      </div>
    </>
  );
}
