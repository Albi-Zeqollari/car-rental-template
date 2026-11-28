/*
 * Dates, availability and pricing for car rental.
 * Dates are ISO strings ("2026-12-24"), times "HH:MM", all in the company's
 * local time; arithmetic is done in UTC so the visitor's time zone never
 * shifts anything. A booking { start, end } blocks the car on the DAYS
 * start … end-1, so a car returned on day X can go out again on day X.
 */
import { SITE, type Car, type CarId, type ExtraId, type LocationId } from './config';

const DAY = 86_400_000;

export const parseISO = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const toISO = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) => toISO(new Date(parseISO(iso).getTime() + n * DAY));
export const diffDays = (from: string, to: string) => Math.round((parseISO(to).getTime() - parseISO(from).getTime()) / DAY);

export function isISODate(value: string | null | undefined): value is string {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseISO(value).getTime());
}
export const isTime = (value: string | null | undefined): value is string => !!value && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

/** Today's date and current time at the company (not in the visitor's time zone). */
export function nowLocal(): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SITE.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` };
}

const minutesOf = (date: string, time: string) => parseISO(date).getTime() / 60_000 + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

export interface Search {
  pickupLoc: LocationId;
  returnLoc: LocationId;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
}

/** Rental days: every started 24 h counts, after a short grace period. */
export function rentalDays(s: Search): number {
  const minutes = minutesOf(s.returnDate, s.returnTime) - minutesOf(s.pickupDate, s.pickupTime);
  return Math.max(1, Math.ceil((minutes - SITE.graceMinutes) / 1440));
}

export const isAfterHours = (time: string) => time < SITE.officeHours.open || time >= SITE.officeHours.close;

export type SearchCheck = { ok: true } | { ok: false; reason: 'order' | 'past' | 'tooFar' };

export function checkSearch(s: Search): SearchCheck {
  const now = nowLocal();
  if (minutesOf(s.returnDate, s.returnTime) <= minutesOf(s.pickupDate, s.pickupTime)) return { ok: false, reason: 'order' };
  if (minutesOf(s.pickupDate, s.pickupTime) < minutesOf(now.date, now.time)) return { ok: false, reason: 'past' };
  if (diffDays(now.date, s.returnDate) > SITE.bookingWindowDays) return { ok: false, reason: 'tooFar' };
  return { ok: true };
}

// ---------- Availability ----------

export interface Booking {
  start: string;
  end: string;
}
export type Availability = Record<CarId, Booking[]>;

/**
 * How many cars of this model are still free for the whole rental: the fleet
 * size minus the busiest day's bookings.
 */
export function carsLeft(car: Car, bookings: Booking[], s: Search): number {
  const last = s.returnDate > s.pickupDate ? addDays(s.returnDate, -1) : s.pickupDate;
  let busiest = 0;
  for (let d = s.pickupDate; d <= last; d = addDays(d, 1)) {
    const busy = bookings.filter((b) => b.start <= d && d < b.end).length;
    busiest = Math.max(busiest, busy);
  }
  return Math.max(0, car.count - busiest);
}

// ---------- Pricing ----------

export function isHighSeason(iso: string): boolean {
  const md = iso.slice(5);
  return SITE.highSeason.some(({ from, to }) => (from <= to ? md >= from && md <= to : md >= from || md <= to));
}

export type Cover = 'basic' | 'full';

export interface Options {
  cover: Cover;
  extras: Partial<Record<ExtraId, number>>;
  youngDriver: boolean;
}

export const DEFAULT_OPTIONS: Options = { cover: 'basic', extras: {}, youngDriver: false };

export interface Quote {
  days: number;
  /** Days grouped by daily rate. */
  lines: { rate: number; count: number }[];
  subtotal: number;
  discountPct: number;
  discount: number;
  cover: number;
  extras: { id: ExtraId; qty: number; amount: number }[];
  locationFees: number;
  afterHours: number;
  youngDriver: number;
  total: number;
  deposit: number;
  /** Lowest per-day price for this car and search, for the card. */
  perDay: number;
}

export function quote(car: Car, s: Search, options: Options = DEFAULT_OPTIONS): Quote {
  const days = rentalDays(s);
  const byRate = new Map<number, number>();
  for (let i = 0; i < days; i++) {
    const day = addDays(s.pickupDate, i);
    const rate = isHighSeason(day) ? car.rates.high : car.rates.low;
    byRate.set(rate, (byRate.get(rate) ?? 0) + 1);
  }
  const lines = [...byRate].map(([rate, count]) => ({ rate, count })).sort((a, b) => a.rate - b.rate);
  const subtotal = lines.reduce((sum, l) => sum + l.rate * l.count, 0);
  const discountPct = [...SITE.lengthDiscounts].reverse().find((d) => days >= d.fromDays)?.pct ?? 0;
  const discount = Math.round((subtotal * discountPct) / 100);
  const cover = options.cover === 'full' ? car.fullCoverPerDay * days : 0;

  const extras = SITE.extras
    .map((e) => {
      const qty = Math.min(options.extras[e.id] ?? 0, e.maxQty);
      const each = e.per === 'day' ? Math.min(e.price * days, e.maxPerItem ?? Infinity) : e.price;
      return { id: e.id, qty, amount: qty * each };
    })
    .filter((e) => e.qty > 0);

  const fee = (id: LocationId) => SITE.locations.find((l) => l.id === id)?.fee ?? 0;
  const locationFees = fee(s.pickupLoc) + fee(s.returnLoc);
  const afterHours = (isAfterHours(s.pickupTime) ? SITE.afterHoursFee : 0) + (isAfterHours(s.returnTime) ? SITE.afterHoursFee : 0);
  const youngDriver = options.youngDriver ? Math.min(SITE.youngDriverPerDay * days, SITE.youngDriverMax) : 0;

  const total = subtotal - discount + cover + extras.reduce((sum, e) => sum + e.amount, 0) + locationFees + afterHours + youngDriver;
  return {
    days,
    lines,
    subtotal,
    discountPct,
    discount,
    cover,
    extras,
    locationFees,
    afterHours,
    youngDriver,
    total,
    deposit: options.cover === 'full' ? SITE.fullCoverDeposit : car.deposit,
    perDay: Math.round((subtotal - discount) / days),
  };
}

// ---------- Sample availability for the demo ----------

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Plausible rentals for every car in the fleet, relative to today. */
export function sampleAvailability(): Availability {
  const today = nowLocal().date;
  const result = {} as Availability;
  SITE.cars.forEach((car, i) => {
    const bookings: Booking[] = [];
    for (let unit = 0; unit < car.count; unit++) {
      const random = mulberry32(Number(today.slice(0, 7).replace('-', '')) * 13 + i * 101 + unit * 7);
      let cursor = addDays(today, -3 + Math.floor(random() * 4));
      const horizon = addDays(today, 150);
      while (cursor < horizon) {
        const gap = 1 + Math.floor(random() * 7);
        const stay = 2 + Math.floor(random() * 7);
        const start = addDays(cursor, gap);
        bookings.push({ start, end: addDays(start, stay) });
        cursor = addDays(start, stay);
      }
    }
    result[car.id] = bookings;
  });
  return result;
}
