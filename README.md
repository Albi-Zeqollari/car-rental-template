# Car rental site template (Tirana Airport)

A booking site for small car rental companies at Tirana Airport.
Customers pick places, dates and times, and see every car's live
availability and exact total. They choose insurance and extras, then send
the request on WhatsApp.

It is built with React, Vite and TypeScript, in English, Italian and
Albanian. There is no backend or database, and the site stores no data.

**What it does:**

- **Search:** pick-up and return place, date and time. Prices show
  immediately for default dates (tomorrow, 3 days). The search is kept in the
  URL, so a quote can be shared.
- **Fleet:** filters by category and "automatic only". Each car shows
  *Available*, *Only 1 left* or *Not available*, based on how many identical
  cars the company has (`count`). Available cars are listed first, cheapest
  first, with the total and price per day.
- **Pricing engine:**
  - rental days counted per 24 h with a grace period
  - low and high season daily rates
  - longer-rental discounts (3+, 7+, 21+ days)
  - basic cover (deposit = excess) or full cover (per day, low deposit)
  - extras, capped per rental: child seat, additional driver, Green Card
    for cross-border trips, Wi-Fi
  - delivery and one-way fees per place
  - out-of-hours handover fee
  - young-driver fee
- **Booking panel:** what's included, insurance cards, extras, driver age, a
  live price breakdown with the deposit, and on phones a sticky total. The
  request opens WhatsApp with car, places, times, cover, extras, driver,
  total, name, phone and flight number already written.
- **Calendar sync:** one Google Calendar per car model (one event per
  rental) blocks dates automatically, refreshed hourly by a GitHub Action.
  Overlapping events count as separate cars.
- **Motion and accessibility:** price changes animate, sections reveal on
  scroll, the nav highlights the current section, and reviews rotate in a
  carousel. All motion turns off for visitors with "reduce motion" enabled.
  Albanian dates are formatted correctly even in Chrome, which ships without
  Albanian date data.

## Run it

Requires Node 22.12+.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve dist/ locally
```

## Set up a new company

1. **`src/config.ts`**:
   - company details and office hours
   - out-of-hours fee and grace minutes
   - high season, discounts and age rules
   - deposits and full-cover price
   - extras and their caps
   - places and their fees
   - **the fleet**: model, category, photo, seats, bags, gearbox, fuel,
     rates, deposit, full-cover price per day, `count`

   Set `demo: false`.
2. **`src/i18n.ts`**: wording in all three languages. English is the master
   copy, and the build fails if a key is missing elsewhere. Check the
   conditions (`cond.*`) and FAQ answers against the company's real rental
   contract.
3. **Photos**: put the company's own photos in `public/images/` and set
   `photo` per car. Real fleet photos are much more convincing than stock
   photos. Aim for about 1000px wide and under 150 KB.
4. **Branding**: colour tokens at the top of `src/styles.css`, plus
   `public/favicon.svg`.
5. **Privacy page**: fill in the `[X]` and `[provider]` fields in the
   `privacy.*` keys, remove the template note in `src/PrivacyPage.tsx`, and
   have it reviewed.
6. Update the static `<title>` and description in `index.html`.

## Calendar sync (Google Calendar)

Most small rental companies already track bookings in a calendar. Use **one
Google Calendar per car model** and **one event per rental** (all-day events
from pick-up date to return date). With 3 Golfs, three overlapping events
mean all three are out.

1. In each calendar: **Settings → Integrate calendar → Secret address in iCal
   format**.
2. In the GitHub repo, go to **Settings → Secrets and variables → Actions →
   Secrets** and add `ICAL_URLS`. The keys are the car ids from `config.ts`:
   ```json
   {
     "fiat500": "https://calendar.google.com/calendar/ical/…/private-…/basic.ics",
     "golf": "https://calendar.google.com/calendar/ical/…/private-…/basic.ics"
   }
   ```
   A model can take several feeds (`["…", "…"]`). Exact duplicates are
   dropped.
3. Under **Variables**, add `ICAL_SYNC` = `true` to turn on the hourly refresh.
4. Run the workflow once (*Actions → Deploy to GitHub Pages → Run workflow*).
   The page then shows "Availability synced · time".

The secret addresses give read access to the calendars, so keep them in the
secret, never in the code. The script never prints them. If a feed is down,
the deploy continues with the other feeds.

To test locally: `ICAL_URLS='{"golf":"https://…"}' npm run sync-calendars`,
then `npm run dev`. The generated file is git-ignored.

## Before going live

- [ ] `demo: false`; every rate, fee, deposit, extra, age rule and
      condition confirmed by the company in writing
- [ ] Each car's `count` matches the real fleet, and calendar sync is working
- [ ] The WhatsApp number works: open `https://wa.me/<number>` on a phone
- [ ] Stock photos replaced with the real cars
- [ ] Sample reviews replaced with real ones (with permission) or a link to
      the company's Google profile. Never publish invented reviews.
- [ ] Insurance wording (CDW, excess, full cover) matches the company's
      actual insurance policy
- [ ] Cross-border rules (which countries, Green Card cost) checked with the
      company's insurer
- [ ] Privacy policy completed and reviewed

## Deploy

The demo deploys to GitHub Pages on every push to `main`, and hourly when
calendar sync is on. For a client, any static host works (Cloudflare Pages,
Netlify, Vercel). Run `npm run sync-calendars && npm run build` there on a
schedule.

## Privacy by design

- No cookies, analytics, Google Fonts or map embeds, so there is no cookie
  banner to show.
- The request form sends nothing to a server. It opens WhatsApp with the
  request written out. Driver licence and ID data are only handled at
  pick-up, under the rental contract.
- If you add analytics, a map embed or online payment, add a consent banner
  and update the privacy policy first (GDPR / Albanian Law 124/2024).

## Photo credits

Demo photos are from [Pexels](https://www.pexels.com/license/) (free for
commercial use, no attribution required):
[Vlorë coastal road](https://www.pexels.com/photo/village-architecture-on-steep-slope-of-mountain-11791769/),
[Fiat 500](https://www.pexels.com/photo/photo-of-a-parked-white-fiat-500-abarth-2989652/),
[VW Golf](https://www.pexels.com/photo/white-car-parked-on-the-street-5471133/),
[BMW 3 Series](https://www.pexels.com/photo/black-bmw-320d-on-pavement-in-side-view-18688726/),
[Toyota Land Cruiser](https://www.pexels.com/photo/vehicle-parked-on-roadside-5966959/),
[Volvo XC90](https://www.pexels.com/photo/white-suv-car-on-the-road-14776590/),
[minivan](https://www.pexels.com/photo/a-chrysler-pacifica-minivan-driving-on-a-road-in-mountains-20512070/).
They are stand-ins. Never present them as a company's own fleet.

## Known limitations

- **No online payment or deposit pre-authorisation:** the company confirms
  on WhatsApp and takes payment at pick-up. A Stripe Payment Link for a
  booking deposit is the simplest next step.
- **Availability is per day,** not per hour. A car returned in the morning
  counts as free again that same day.
- **SEO across languages:** one URL for all languages, rendered with
  JavaScript. Prerender per-language pages for serious SEO.
- Currency formats in the English style (`€90`) in Chrome's Albanian mode.
