import { useEffect, useState } from 'react';
import { SITE, type CarId, type LocationId } from './config';
import { addDays, isISODate, isTime, nowLocal, sampleAvailability, type Availability, type Booking, type Search } from './rental';

export interface AvailabilityState {
  data: Availability;
  source: 'sample' | 'sync';
  updated?: string;
}

/**
 * Uses public/availability.json when the CI calendar sync produced one
 * (scripts/sync-ical.mjs); otherwise sample rentals for the demo.
 */
export function useAvailability(): AvailabilityState {
  const [state, setState] = useState<AvailabilityState>(() => ({ data: sampleAvailability(), source: 'sample' }));
  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}availability.json`, { cache: 'no-store' })
      .then((res) => (res.ok && res.headers.get('content-type')?.includes('json') ? res.json() : null))
      .then((json: { updated?: string; units?: Partial<Record<CarId, Booking[]>> } | null) => {
        if (cancelled || !json?.units) return;
        const data = {} as Availability;
        for (const car of SITE.cars) data[car.id] = json.units[car.id] ?? [];
        setState({ data, source: 'sync', updated: json.updated });
      })
      .catch(() => {
        /* keep sample data */
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
}

const LOCATION_IDS = SITE.locations.map((l) => l.id);
const isLocation = (v: string | null): v is LocationId => !!v && (LOCATION_IDS as string[]).includes(v);

/** Tomorrow 10:00 at the airport, back 3 days later — so prices show straight away. */
export function defaultSearch(): Search {
  const today = nowLocal().date;
  return {
    pickupLoc: 'airport',
    returnLoc: 'airport',
    pickupDate: addDays(today, 1),
    pickupTime: '10:00',
    returnDate: addDays(today, 4),
    returnTime: '10:00',
  };
}

function readSearch(): Search {
  const p = new URLSearchParams(window.location.search);
  const d = defaultSearch();
  const pd = p.get('pd');
  const rd = p.get('rd');
  const pt = p.get('pt');
  const rt = p.get('rt');
  const from = p.get('from');
  const to = p.get('to');
  return {
    pickupLoc: isLocation(from) ? from : d.pickupLoc,
    returnLoc: isLocation(to) ? to : isLocation(from) ? from : d.returnLoc,
    pickupDate: isISODate(pd) ? pd : d.pickupDate,
    pickupTime: isTime(pt) ? pt : d.pickupTime,
    returnDate: isISODate(rd) ? rd : d.returnDate,
    returnTime: isTime(rt) ? rt : d.returnTime,
  };
}

/** The search lives in the URL, so a quote can be shared. */
export function useSearch(): [Search, (s: Search) => void, boolean] {
  const [search, setSearch] = useState<Search>(readSearch);
  const [touched, setTouched] = useState(() => new URLSearchParams(window.location.search).has('pd'));

  useEffect(() => {
    if (!touched) return;
    const url = new URL(window.location.href);
    url.searchParams.set('from', search.pickupLoc);
    url.searchParams.set('to', search.returnLoc);
    url.searchParams.set('pd', search.pickupDate);
    url.searchParams.set('pt', search.pickupTime);
    url.searchParams.set('rd', search.returnDate);
    url.searchParams.set('rt', search.returnTime);
    window.history.replaceState(null, '', url);
  }, [search, touched]);

  return [
    search,
    (s: Search) => {
      setTouched(true);
      setSearch(s);
    },
    touched,
  ];
}
