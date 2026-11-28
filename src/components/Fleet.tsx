import { useState } from 'react';
import { SITE, type Car, type Category } from '../config';
import { daysLabel, formatDate, formatEur, img } from '../format';
import { useLang } from '../lang';
import { carsLeft, quote, type Search } from '../rental';
import type { AvailabilityState } from '../state';
import { DemoOnly } from './Demo';
import { BagIcon, CheckIcon, FuelIcon, GearIcon, SnowIcon, UsersIcon } from './Icons';
import { Reveal } from './Motion';

export function CarSpecs({ car }: { car: Car }) {
  const { t } = useLang();
  return (
    <ul className="specs">
      <li>
        <UsersIcon /> {t('car.seats', { n: car.seats })}
      </li>
      <li>
        <GearIcon /> {t(`car.${car.transmission}`)}
      </li>
      <li>
        <FuelIcon /> {t(`car.${car.fuel}`)}
        {car.fourWheelDrive ? ` · ${t('car.4x4')}` : ''}
      </li>
      <li>
        <BagIcon /> {t('car.bags', { large: car.bags.large, small: car.bags.small })}
      </li>
      <li>
        <SnowIcon /> {t('car.ac')}
      </li>
    </ul>
  );
}

const CATEGORIES: Category[] = ['economy', 'compact', 'sedan', 'suv', 'van'];

interface FleetProps {
  search: Search;
  availability: AvailabilityState;
  onOpen: (car: Car) => void;
}

export function Fleet({ search, availability, onOpen }: FleetProps) {
  const { t, lang } = useLang();
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [autoOnly, setAutoOnly] = useState(false);
  const eur = (n: number) => formatEur(n, lang);
  const when = (date: string, time: string) => `${formatDate(date, lang, { weekday: 'short', day: 'numeric', month: 'short' })} ${time}`;

  const rows = SITE.cars
    .filter((car) => (category === 'all' || car.category === category) && (!autoOnly || car.transmission === 'automatic'))
    .map((car) => ({ car, left: carsLeft(car, availability.data[car.id], search), price: quote(car, search) }))
    // Available cars first, cheapest first.
    .sort((a, b) => Number(b.left > 0) - Number(a.left > 0) || a.price.total - b.price.total);

  const days = rows[0]?.price.days ?? quote(SITE.cars[0], search).days;

  return (
    <section className="section" id="fleet">
      <div className="container">
        <Reveal>
          <h2>{t('fleet.title')}</h2>
          <p className="section-lead">{t('fleet.subtitle')}</p>
        </Reveal>

        <div className="results-bar">
          <span>
            {t('fleet.summary', {
              pickup: `${t(`loc.${search.pickupLoc}`)}, ${when(search.pickupDate, search.pickupTime)}`,
              return: `${t(`loc.${search.returnLoc}`)}, ${when(search.returnDate, search.returnTime)}`,
              days: daysLabel(t, days),
            })}
          </span>
          <a className="link-btn" href="#top">
            {t('fleet.change')}
          </a>
        </div>

        <div className="filters" role="group">
          <button type="button" className="chip" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>
            {t('filter.all')}
          </button>
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
              {t(`cat.${c}`)}
            </button>
          ))}
          <label className="toggle">
            <input type="checkbox" checked={autoOnly} onChange={(e) => setAutoOnly(e.target.checked)} />
            <span>{t('filter.auto')}</span>
          </label>
        </div>

        {rows.length === 0 && <p className="muted">{t('fleet.none')}</p>}

        <ul className="cars">
          {rows.map(({ car, left, price }, i) => (
            <Reveal as="li" key={car.id} delay={i * 70} className={left > 0 ? 'car-card' : 'car-card is-dimmed'}>
              <div className="car-photo">
                <img src={img(car.photo)} alt={t('car.orSimilar', { model: car.model })} loading={i < 3 ? 'eager' : 'lazy'} />
                <span className="car-cat">{t(`cat.${car.category}`)}</span>
              </div>
              <div className="car-body">
                <p className={left > 0 ? (left === 1 ? 'status status-warn' : 'status status-ok') : 'status status-no'}>
                  {left === 0 ? (
                    t('car.unavailable')
                  ) : left === 1 ? (
                    t('car.left', { n: 1 })
                  ) : (
                    <>
                      <CheckIcon size={14} /> {t('car.available')}
                    </>
                  )}
                </p>
                <h3>{t('car.orSimilar', { model: car.model })}</h3>
                <CarSpecs car={car} />
                <div className="car-foot">
                  <p className="car-price">
                    <strong key={price.total} className="pop">
                      {eur(price.total)}
                    </strong>
                    <span>
                      {t('car.total', { days: daysLabel(t, price.days) })} · {t('car.perDay', { amount: eur(price.perDay) })}
                    </span>
                  </p>
                  <button type="button" className="btn btn-primary" disabled={left === 0} onClick={() => onOpen(car)}>
                    {t('car.book')}
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>

        <p className="small muted sync-note">
          {availability.source === 'sync' && availability.updated
            ? t('fleet.synced', { time: `${formatDate(availability.updated.slice(0, 10), lang)} ${availability.updated.slice(11, 16)} UTC` })
            : null}
        </p>
        {availability.source === 'sample' && (
          <DemoOnly>
            <p className="demo-note">{t('fleet.syncedSample')}</p>
          </DemoOnly>
        )}
      </div>
    </section>
  );
}
