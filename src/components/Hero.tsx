import { useEffect, useId, useState, type FormEvent } from 'react';
import { SITE, type LocationId } from '../config';
import { img } from '../format';
import type { MessageKey } from '../i18n';
import { useLang } from '../lang';
import { addDays, checkSearch, nowLocal, type Search } from '../rental';
import { CheckIcon } from './Icons';

interface HeroProps {
  search: Search;
  onSearch: (search: Search) => void;
}

/** 30-minute slots for the time pickers. */
const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);

const ERRORS: Record<string, MessageKey> = { order: 'err.order', past: 'err.past', tooFar: 'err.tooFar' };

export function Hero({ search, onSearch }: HeroProps) {
  const { t } = useLang();
  const id = useId();
  const [draft, setDraft] = useState<Search>(search);
  const [error, setError] = useState<MessageKey | null>(null);
  const today = nowLocal().date;

  // Keep the form in step when the search changes elsewhere (e.g. from the dialog).
  useEffect(() => setDraft(search), [search]);

  const set = <K extends keyof Search>(key: K, value: Search[K]) => setDraft((d) => ({ ...d, [key]: value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    const check = checkSearch(draft);
    if (!check.ok) return setError(ERRORS[check.reason]);
    setError(null);
    onSearch(draft);
    document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' });
  }

  const locationSelect = (key: 'pickupLoc' | 'returnLoc', label: MessageKey) => (
    <div className="search-field search-loc">
      <label htmlFor={`${id}-${key}`}>{t(label)}</label>
      <select
        id={`${id}-${key}`}
        value={draft[key]}
        onChange={(e) => {
          const value = e.target.value as LocationId;
          // Changing the pick-up place moves the return with it while they were the same.
          if (key === 'pickupLoc' && draft.returnLoc === draft.pickupLoc) setDraft((d) => ({ ...d, pickupLoc: value, returnLoc: value }));
          else set(key, value);
        }}
      >
        {SITE.locations.map((l) => (
          <option key={l.id} value={l.id}>
            {t(`loc.${l.id}`)}
          </option>
        ))}
      </select>
    </div>
  );

  const dateTime = (dateKey: 'pickupDate' | 'returnDate', timeKey: 'pickupTime' | 'returnTime', label: MessageKey) => (
    <div className="search-field search-when">
      <label htmlFor={`${id}-${dateKey}`}>{t(label)}</label>
      <div className="date-time">
        <input
          id={`${id}-${dateKey}`}
          type="date"
          min={dateKey === 'returnDate' ? draft.pickupDate : today}
          value={draft[dateKey]}
          onChange={(e) => {
            const value = e.target.value;
            if (dateKey === 'pickupDate' && value && draft.returnDate <= value) {
              setDraft((d) => ({ ...d, pickupDate: value, returnDate: addDays(value, 3) }));
            } else set(dateKey, value);
          }}
        />
        <select aria-label={`${t(label)} · ${t('search.time')}`} value={draft[timeKey]} onChange={(e) => set(timeKey, e.target.value)}>
          {TIMES.map((time) => (
            <option key={time} value={time}>
              {time}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <section className="hero" id="top">
      <img className="hero-bg" src={img('hero-vlora-road.jpg')} alt="" fetchPriority="high" />
      <div className="hero-shade" aria-hidden="true" />
      <div className="container hero-inner">
        <p className="eyebrow">{t('hero.eyebrow')}</p>
        <h1>{t('hero.title')}</h1>
        <p className="lead">{t('hero.subtitle')}</p>
        <ul className="hero-badges">
          {(['hero.badge.km', 'hero.badge.airport', 'hero.badge.border'] as const).map((key) => (
            <li key={key}>
              <CheckIcon size={16} /> {t(key)}
            </li>
          ))}
        </ul>

        <form className="search" onSubmit={submit} noValidate>
          {locationSelect('pickupLoc', 'search.pickupLoc')}
          {locationSelect('returnLoc', 'search.returnLoc')}
          {dateTime('pickupDate', 'pickupTime', 'search.pickupDate')}
          {dateTime('returnDate', 'returnTime', 'search.returnDate')}
          <button type="submit" className="btn btn-primary btn-lg">
            {t('search.submit')}
          </button>
          {error && (
            <p className="search-error" role="alert">
              {t(error, { n: SITE.bookingWindowDays })}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
