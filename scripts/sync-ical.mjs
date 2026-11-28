#!/usr/bin/env node
/*
 * Pulls each car model's calendar and writes public/availability.json, which
 * the site reads at load.
 *
 * Rental companies usually keep one Google Calendar per car model, with one
 * event per rental. Use its "Secret address in iCal format"
 * (Calendar settings → Integrate calendar). Any iCal feed works.
 *
 * Configure with the ICAL_URLS environment variable (a GitHub Actions
 * secret, because the secret addresses contain private tokens):
 *
 *   ICAL_URLS='{"golf": "https://calendar.google.com/calendar/ical/…/private-…/basic.ics",
 *               "fiat500": ["https://…/basic.ics", "https://…/other-feed.ics"]}'
 *
 * Keys must match the car ids in src/config.ts. Overlapping events are kept
 * apart on purpose: two rentals on the same day mean two cars of that model
 * are out (see `count` in config.ts). Without ICAL_URLS the script does
 * nothing and the site shows sample availability (demo mode).
 * The URLs are never printed.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/availability.json');

const raw = process.env.ICAL_URLS;
if (!raw) {
  console.log('ICAL_URLS is not set: skipping calendar sync (the site will use sample availability).');
  process.exit(0);
}

let config;
try {
  config = JSON.parse(raw);
} catch {
  console.error('ICAL_URLS is not valid JSON.');
  process.exit(1);
}

const toISO = (yyyymmdd) => `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
const addDay = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/** Extracts { start, end } (end = check-out day, exclusive) from every VEVENT. */
function parseIcs(text) {
  // Unfold continuation lines (RFC 5545: a line starting with space/tab continues the previous one).
  const unfolded = text.replace(/\r?\n[ \t]/g, '');
  const events = [];
  for (const block of unfolded.split('BEGIN:VEVENT').slice(1)) {
    const body = block.split('END:VEVENT')[0];
    const start = body.match(/^DTSTART[^:\r\n]*:(\d{8})/m)?.[1];
    const end = body.match(/^DTEND[^:\r\n]*:(\d{8})/m)?.[1];
    if (!start) continue;
    const s = toISO(start);
    const e = end ? toISO(end) : addDay(s);
    if (e > s) events.push({ start: s, end: e });
  }
  return events;
}

/**
 * Sorts rentals and drops exact duplicates (the same rental present in two
 * feeds). Overlaps are NOT merged: each one is a separate car out on the road.
 */
function tidy(ranges) {
  const seen = new Set();
  return [...ranges]
    .sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end))
    .filter((r) => {
      const key = `${r.start}/${r.end}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

const today = new Date().toISOString().slice(0, 10);
const units = {};
let failures = 0;

for (const [unitId, value] of Object.entries(config)) {
  const urls = Array.isArray(value) ? value : [value];
  const ranges = [];
  for (const [i, url] of urls.entries()) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'booking-site-ical-sync' }, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const events = parseIcs(await res.text());
      ranges.push(...events);
      console.log(`${unitId} [feed ${i + 1}/${urls.length}]: ${events.length} blocked ranges`);
    } catch (error) {
      failures++;
      console.error(`${unitId} [feed ${i + 1}/${urls.length}]: failed (${error.message})`);
    }
  }
  // Past stays are irrelevant for availability.
  units[unitId] = tidy(ranges).filter((r) => r.end >= today);
}

if (failures && Object.values(units).every((r) => r.length === 0)) {
  console.error('Every feed failed: keeping the previous availability (not writing the file).');
  process.exit(1);
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify({ updated: new Date().toISOString(), units }, null, 1)}\n`);
console.log(`Wrote ${OUT}`);
