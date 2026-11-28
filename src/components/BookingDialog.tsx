import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { SITE, type Car, type ExtraId } from '../config';
import { daysLabel, formatDate, formatEur, img, pageHref, whatsappUrl } from '../format';
import type { MessageKey } from '../i18n';
import { useLang } from '../lang';
import { quote, type Cover, type Options, type Search } from '../rental';
import { CarSpecs } from './Fleet';
import { CheckIcon, CloseIcon, ShieldIcon, WhatsAppIcon } from './Icons';
import { AnimatedNumber } from './Motion';

interface BookingDialogProps {
  car: Car;
  search: Search;
  onClose: () => void;
}

export function BookingDialog({ car, search, onClose }: BookingDialogProps) {
  const { t, lang } = useLang();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [options, setOptions] = useState<Options>({ cover: 'basic', extras: {}, youngDriver: false });
  const [form, setForm] = useState({ name: '', phone: '', flight: '', message: '', consent: false });
  const [formError, setFormError] = useState<MessageKey | null>(null);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  const eur = (n: number) => formatEur(n, lang);
  const price = quote(car, search, options);
  const when = (date: string, time: string) => `${formatDate(date, lang, { weekday: 'short', day: 'numeric', month: 'short' })}, ${time}`;
  const extraName = (eid: ExtraId) => t(`extra.${eid}`);

  const setCover = (cover: Cover) => setOptions((o) => ({ ...o, cover }));
  /** Functional update, so fast double-taps both count. */
  const changeExtra = (eid: ExtraId, delta: number, max: number) =>
    setOptions((o) => ({ ...o, extras: { ...o.extras, [eid]: Math.min(max, Math.max(0, (o.extras[eid] ?? 0) + delta)) } }));
  const setExtra = (eid: ExtraId, qty: number) => setOptions((o) => ({ ...o, extras: { ...o.extras, [eid]: qty } }));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return setFormError('form.errorRequired');
    if (!form.consent) return setFormError('form.errorConsent');
    setFormError(null);
    const extras = price.extras.map((x) => `${extraName(x.id)} × ${x.qty}`).join(', ') || t('form.none');
    const text = t('form.waMessage', {
      car: t('car.orSimilar', { model: car.model }),
      pickup: `${t(`loc.${search.pickupLoc}`)}, ${when(search.pickupDate, search.pickupTime)}`,
      return: `${t(`loc.${search.returnLoc}`)}, ${when(search.returnDate, search.returnTime)}`,
      days: daysLabel(t, price.days),
      cover: options.cover === 'full' ? t('cover.full') : t('cover.basic'),
      extras,
      driver: options.youngDriver
        ? t('driver.young', { min: SITE.minAge, max: SITE.youngDriverUnder - 1 })
        : t('driver.adult', { age: SITE.youngDriverUnder }),
      total: eur(price.total),
      name: form.name.trim(),
      phone: form.phone.trim(),
      flight: form.flight.trim() || '—',
      message: form.message.trim(),
    }).replace(/\s{2,}/g, ' ');
    window.open(whatsappUrl(text), '_blank', 'noopener,noreferrer');
  }

  return (
    <dialog
      ref={dialog}
      className="booking"
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
    >
      <div className="booking-inner">
        <header className="booking-head">
          <h2 id={`${id}-title`}>{t('car.orSimilar', { model: car.model })}</h2>
          <button type="button" className="round-btn" aria-label={t('dialog.close')} onClick={() => dialog.current?.close()}>
            <CloseIcon />
          </button>
        </header>

        <div className="booking-grid">
          <div className="booking-main">
            <div className="booking-photo">
              <img src={img(car.photo)} alt={t('car.orSimilar', { model: car.model })} />
              <span className="car-cat">{t(`cat.${car.category}`)}</span>
            </div>
            <CarSpecs car={car} />

            <h3>{t('dialog.included')}</h3>
            <ul className="included">
              <li>
                <CheckIcon size={16} /> {t('inc.unlimited')}
              </li>
              <li>
                <CheckIcon size={16} /> {t('inc.basic', { amount: eur(car.deposit) })}
              </li>
              <li>
                <CheckIcon size={16} /> {t('inc.assistance')}
              </li>
              <li>
                <CheckIcon size={16} /> {t('inc.airport')}
              </li>
              <li>
                <CheckIcon size={16} /> {t('inc.cancel', { h: SITE.freeCancellationHours })}
              </li>
            </ul>

            <h3>{t('dialog.cover')}</h3>
            <div className="choice-grid" role="radiogroup" aria-label={t('dialog.cover')}>
              <label className={options.cover === 'basic' ? 'choice is-selected' : 'choice'}>
                <input type="radio" name={`${id}-cover`} checked={options.cover === 'basic'} onChange={() => setCover('basic')} />
                <span className="choice-title">{t('cover.basic')}</span>
                <span className="choice-desc">{t('cover.basicDesc', { amount: eur(car.deposit) })}</span>
              </label>
              <label className={options.cover === 'full' ? 'choice is-selected' : 'choice'}>
                <input type="radio" name={`${id}-cover`} checked={options.cover === 'full'} onChange={() => setCover('full')} />
                <span className="choice-badge">{t('cover.recommended')}</span>
                <span className="choice-title">
                  <ShieldIcon size={16} /> {t('cover.full')}
                </span>
                <span className="choice-desc">
                  {t('cover.fullDesc', { amount: eur(car.fullCoverPerDay), deposit: eur(SITE.fullCoverDeposit) })}
                </span>
              </label>
            </div>

            <h3>{t('dialog.extras')}</h3>
            <ul className="extras">
              {SITE.extras.map((x) => {
                const qty = options.extras[x.id] ?? 0;
                const name = extraName(x.id);
                const desc =
                  x.per === 'day'
                    ? t('extra.perDay', { price: eur(x.price), max: eur(x.maxPerItem ?? x.price) })
                    : t('extra.perRental', { price: eur(x.price) });
                return (
                  <li key={x.id} className={qty ? 'extra is-selected' : 'extra'}>
                    <div>
                      <span className="extra-name">{name}</span>
                      <span className="extra-desc">
                        {desc}
                        {x.id === 'crossBorder' ? ` · ${t('extra.crossBorder.where')}` : ''}
                      </span>
                    </div>
                    {x.maxQty === 1 ? (
                      <label className="switch">
                        <input type="checkbox" checked={qty === 1} onChange={(e) => setExtra(x.id, e.target.checked ? 1 : 0)} aria-label={name} />
                        <span aria-hidden="true" />
                      </label>
                    ) : (
                      <div className="stepper">
                        <button type="button" aria-label={t('extra.less', { name })} disabled={qty === 0} onClick={() => changeExtra(x.id, -1, x.maxQty)}>
                          −
                        </button>
                        <output aria-live="polite">{qty}</output>
                        <button type="button" aria-label={t('extra.more', { name })} disabled={qty >= x.maxQty} onClick={() => changeExtra(x.id, 1, x.maxQty)}>
                          +
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <h3>{t('dialog.driver')}</h3>
            <div className="choice-grid" role="radiogroup" aria-label={t('dialog.driver')}>
              <label className={!options.youngDriver ? 'choice is-selected' : 'choice'}>
                <input type="radio" name={`${id}-age`} checked={!options.youngDriver} onChange={() => setOptions((o) => ({ ...o, youngDriver: false }))} />
                <span className="choice-title">{t('driver.adult', { age: SITE.youngDriverUnder })}</span>
              </label>
              <label className={options.youngDriver ? 'choice is-selected' : 'choice'}>
                <input type="radio" name={`${id}-age`} checked={options.youngDriver} onChange={() => setOptions((o) => ({ ...o, youngDriver: true }))} />
                <span className="choice-title">{t('driver.young', { min: SITE.minAge, max: SITE.youngDriverUnder - 1 })}</span>
                <span className="choice-desc">
                  {t('driver.youngFee', { amount: eur(SITE.youngDriverPerDay), max: eur(SITE.youngDriverMax) })}
                </span>
              </label>
            </div>
          </div>

          <aside className="booking-side">
            <h3>{t('dialog.trip')}</h3>
            <div className="trip">
              <div>
                <span>{t('trip.pickup')}</span>
                <strong>{t(`loc.${search.pickupLoc}`)}</strong>
                <em>{when(search.pickupDate, search.pickupTime)}</em>
              </div>
              <div>
                <span>{t('trip.return')}</span>
                <strong>{t(`loc.${search.returnLoc}`)}</strong>
                <em>{when(search.returnDate, search.returnTime)}</em>
              </div>
            </div>
            <a className="link-btn small" href="#top" onClick={() => dialog.current?.close()}>
              {t('trip.change')}
            </a>

            <dl className="price">
              {price.lines.map((l) => (
                <div key={l.rate}>
                  <dt>{t('price.line', { rate: eur(l.rate), days: daysLabel(t, l.count) })}</dt>
                  <dd>{eur(l.rate * l.count)}</dd>
                </div>
              ))}
              {price.discount > 0 && (
                <div className="price-discount">
                  <dt>{t('price.discount', { pct: price.discountPct })}</dt>
                  <dd>−{eur(price.discount)}</dd>
                </div>
              )}
              {price.cover > 0 && (
                <div>
                  <dt>{t('price.cover')}</dt>
                  <dd>{eur(price.cover)}</dd>
                </div>
              )}
              {price.extras.map((x) => (
                <div key={x.id}>
                  <dt>{t('price.extra', { name: extraName(x.id), qty: x.qty })}</dt>
                  <dd>{eur(x.amount)}</dd>
                </div>
              ))}
              {price.locationFees > 0 && (
                <div>
                  <dt>{t('price.location')}</dt>
                  <dd>{eur(price.locationFees)}</dd>
                </div>
              )}
              {price.afterHours > 0 && (
                <div>
                  <dt>{t('price.afterHours')}</dt>
                  <dd>{eur(price.afterHours)}</dd>
                </div>
              )}
              {price.youngDriver > 0 && (
                <div>
                  <dt>{t('price.youngDriver')}</dt>
                  <dd>{eur(price.youngDriver)}</dd>
                </div>
              )}
              <div className="price-total">
                <dt>{t('price.total')}</dt>
                <dd>
                  <AnimatedNumber value={price.total} format={eur} />
                </dd>
              </div>
            </dl>
            <p className="deposit">
              <ShieldIcon size={16} /> {t('price.deposit', { amount: eur(price.deposit) })}
            </p>

            <form className="form" onSubmit={submit} noValidate>
              <div className="field">
                <label htmlFor={`${id}-name`}>{t('form.name')} *</label>
                <input id={`${id}-name`} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor={`${id}-phone`}>{t('form.phone')} *</label>
                <input id={`${id}-phone`} type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor={`${id}-flight`}>{t('form.flight')}</label>
                <input id={`${id}-flight`} value={form.flight} placeholder="W6 4421" onChange={(e) => setForm({ ...form, flight: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor={`${id}-msg`}>{t('form.message')}</label>
                <textarea id={`${id}-msg`} rows={2} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <label className="consent">
                <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
                <span>
                  {t('form.consent')}
                  <a href={pageHref('privacy.html', lang)} target="_blank" rel="noopener">
                    {t('form.privacyLink')}
                  </a>
                  . *
                </span>
              </label>
              {formError && (
                <p className="form-error" role="alert">
                  {t(formError)}
                </p>
              )}
              <button type="submit" className="btn btn-wa btn-lg btn-block">
                <WhatsAppIcon /> {t('form.submit')}
              </button>
              <p className="hint">{t('price.note')}</p>
            </form>
          </aside>
        </div>

        {/* Phones: the live total stays visible while choosing options. */}
        <div className="booking-mobile-total">
          <div>
            <span>{t('price.total')}</span>
            <strong>
              <AnimatedNumber value={price.total} format={eur} />
            </strong>
          </div>
          <button
            type="button"
            className="btn btn-wa"
            onClick={() => document.getElementById(`${id}-name`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
          >
            <WhatsAppIcon size={18} /> {t('car.book')}
          </button>
        </div>
      </div>
    </dialog>
  );
}
