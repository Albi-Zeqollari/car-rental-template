/*
 * Rental company settings — the main file to edit for a new client
 * (texts live in i18n.ts).
 *
 * Everything below is SAMPLE data for the demo. Replace it with the
 * company's real fleet, rates, fees and conditions before going live.
 */
import type { Lang } from './i18n';

export type CarId = 'fiat500' | 'golf' | 'bmw3' | 'landcruiser' | 'xc90' | 'minivan';
export type Category = 'economy' | 'compact' | 'sedan' | 'suv' | 'van';
export type ExtraId = 'childSeat' | 'extraDriver' | 'crossBorder' | 'wifi';
export type LocationId = 'airport' | 'office' | 'tiranaHotel' | 'durres' | 'vlora' | 'saranda';

export interface Car {
  /** Must match the keys in ICAL_URLS (calendar sync). */
  id: CarId;
  /** Model shown as "<model> or similar". */
  model: string;
  category: Category;
  photo: string;
  seats: number;
  doors: number;
  /** Big suitcases / small bags. */
  bags: { large: number; small: number };
  transmission: 'manual' | 'automatic';
  fuel: 'petrol' | 'diesel' | 'hybrid';
  fourWheelDrive?: boolean;
  /** Daily rate in EUR outside / inside the high season. */
  rates: { low: number; high: number };
  /** Security deposit with basic cover (= the excess), EUR. */
  deposit: number;
  /** Full cover price per day; deposit drops to `fullCoverDeposit`. */
  fullCoverPerDay: number;
  /** How many identical cars the company has (shown as "2 left"). */
  count: number;
}

export interface Extra {
  id: ExtraId;
  /** 'day' = per rental day, 'rental' = once per rental. */
  per: 'day' | 'rental';
  price: number;
  /** Cap per item for per-day extras, EUR (industry standard). */
  maxPerItem?: number;
  maxQty: number;
}

export interface SiteConfig {
  name: string;
  city: string;
  /** false before delivery: hides the demo banner and every <DemoOnly> note. */
  demo: boolean;
  defaultLang: Lang;
  languages: Lang[];
  /** International format, digits only (used for wa.me links). */
  whatsapp: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  address: string;
  mapsUrl: string;
  timeZone: string;
  /** Free handovers inside these hours; outside them `afterHoursFee` applies. */
  officeHours: { open: string; close: string };
  afterHoursFee: number;
  /** A rental day is 24 h; returns up to this many minutes late are free. */
  graceMinutes: number;
  highSeason: { from: string; to: string }[];
  /** Per-day discount from N rental days. */
  lengthDiscounts: { fromDays: number; pct: number }[];
  minAge: number;
  /** Drivers younger than this pay the young-driver fee. */
  youngDriverUnder: number;
  youngDriverPerDay: number;
  youngDriverMax: number;
  licenceYears: number;
  fullCoverDeposit: number;
  freeCancellationHours: number;
  bookingWindowDays: number;
  extras: Extra[];
  /** Fee per handover (pickup or return) at each place, EUR. */
  locations: { id: LocationId; fee: number }[];
  cars: Car[];
}

export const SITE: SiteConfig = {
  name: 'Nova Drive',
  city: 'Tirana',
  demo: true,

  defaultLang: 'en',
  languages: ['en', 'it', 'sq'],

  whatsapp: '355690000000',
  phoneDisplay: '+355 69 000 0000',
  phoneHref: '+355690000000',
  email: 'info@example.com',
  address: 'Rruga Shembull 1, Rinas (5 min from Tirana Airport)',
  mapsUrl: 'https://maps.google.com/?q=Tirana+International+Airport',
  timeZone: 'Europe/Tirane',

  officeHours: { open: '08:00', close: '20:00' },
  afterHoursFee: 20,
  graceMinutes: 59,

  highSeason: [
    { from: '06-15', to: '09-15' },
    { from: '12-20', to: '01-05' },
  ],
  lengthDiscounts: [
    { fromDays: 3, pct: 10 },
    { fromDays: 7, pct: 20 },
    { fromDays: 21, pct: 30 },
  ],

  minAge: 21,
  youngDriverUnder: 25,
  youngDriverPerDay: 7,
  youngDriverMax: 70,
  licenceYears: 2,
  fullCoverDeposit: 100,
  freeCancellationHours: 48,
  bookingWindowDays: 365,

  extras: [
    { id: 'childSeat', per: 'day', price: 4, maxPerItem: 30, maxQty: 3 },
    { id: 'extraDriver', per: 'day', price: 5, maxPerItem: 40, maxQty: 2 },
    { id: 'crossBorder', per: 'rental', price: 40, maxQty: 1 },
    { id: 'wifi', per: 'day', price: 5, maxPerItem: 50, maxQty: 1 },
  ],

  locations: [
    { id: 'airport', fee: 0 },
    { id: 'office', fee: 0 },
    { id: 'tiranaHotel', fee: 10 },
    { id: 'durres', fee: 30 },
    { id: 'vlora', fee: 60 },
    { id: 'saranda', fee: 90 },
  ],

  cars: [
    {
      id: 'fiat500',
      model: 'Fiat 500',
      category: 'economy',
      photo: 'fiat-500.jpg',
      seats: 4,
      doors: 3,
      bags: { large: 1, small: 1 },
      transmission: 'manual',
      fuel: 'petrol',
      rates: { low: 25, high: 40 },
      deposit: 300,
      fullCoverPerDay: 8,
      count: 3,
    },
    {
      id: 'golf',
      model: 'VW Golf',
      category: 'compact',
      photo: 'vw-golf.jpg',
      seats: 5,
      doors: 5,
      bags: { large: 2, small: 1 },
      transmission: 'manual',
      fuel: 'diesel',
      rates: { low: 32, high: 50 },
      deposit: 400,
      fullCoverPerDay: 10,
      count: 3,
    },
    {
      id: 'bmw3',
      model: 'BMW 3 Series',
      category: 'sedan',
      photo: 'bmw-3.jpg',
      seats: 5,
      doors: 4,
      bags: { large: 2, small: 2 },
      transmission: 'automatic',
      fuel: 'diesel',
      rates: { low: 55, high: 80 },
      deposit: 700,
      fullCoverPerDay: 15,
      count: 2,
    },
    {
      id: 'landcruiser',
      model: 'Toyota Land Cruiser',
      category: 'suv',
      photo: 'land-cruiser.jpg',
      seats: 5,
      doors: 5,
      bags: { large: 3, small: 2 },
      transmission: 'automatic',
      fuel: 'diesel',
      fourWheelDrive: true,
      rates: { low: 70, high: 100 },
      deposit: 800,
      fullCoverPerDay: 16,
      count: 2,
    },
    {
      id: 'xc90',
      model: 'Volvo XC90',
      category: 'suv',
      photo: 'volvo-xc90.jpg',
      seats: 7,
      doors: 5,
      bags: { large: 3, small: 2 },
      transmission: 'automatic',
      fuel: 'hybrid',
      fourWheelDrive: true,
      rates: { low: 95, high: 140 },
      deposit: 1000,
      fullCoverPerDay: 20,
      count: 1,
    },
    {
      id: 'minivan',
      model: 'Chrysler Pacifica',
      category: 'van',
      photo: 'minivan.jpg',
      seats: 7,
      doors: 5,
      bags: { large: 4, small: 3 },
      transmission: 'automatic',
      fuel: 'hybrid',
      rates: { low: 75, high: 110 },
      deposit: 800,
      fullCoverPerDay: 16,
      count: 1,
    },
  ],
};
