# CLAUDE.md

Admin-only, single-screen monthly calendar for a community vacation apartment. All UI in Hebrew, `dir="rtl"`. Full spec: `SPEC.md`.

## Run

```
npm install
npm run dev      # http://localhost:5173
npm run build    # run after every change; must pass
```

No test runner is set up. Pure logic lives in `src/lib/` so it can be checked in isolation.

Stack: Vite 5 + React 18, Tailwind CSS v3, lucide-react, @supabase/supabase-js. Do not add other libraries without asking the user.

## Modes

- **Demo**: `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` empty → `supabase` is `null`, `isMock` is true, 4 sample bookings in the current month (`lib/mockData.js`), changes live only in React state.
- **Supabase**: run `supabase/schema.sql` in the SQL Editor, fill `.env`. Template: `.env.example`.
- `VITE_APARTMENT_ADDRESS` is the address in the WhatsApp message.

## Structure

```
src/
  App.jsx                 composition: month cursor + which modal is open
  supabaseClient.js       client or null (demo mode)
  lib/                    pure logic, no React
    dates.js              YYYY-MM-DD string helpers, Hebrew month/day names
    calendar.js           occupies, dayBookings, weeksOf, weekBars (bar layout), rangeBookings, findOverlap
    views.js              VIEWS/TABS, viewDays, shiftView, viewTitle (day/week/month navigation)
    booking.js            newBooking defaults, validateBooking
    whatsapp.js           wa.me link + message text
    checkout.js           CHECKLIST items, checkoutLink, ?checkout= token from the URL
    mockData.js           demo bookings
    bookingsApi.js        CRUD; the only place that branches on demo vs Supabase
  hooks/
    useBookings.js        bookings state + save/remove (errors are thrown to the caller)
    useAsyncAction.js     busy/error state shared by the modals
    useSwipe.js           horizontal finger swipe → prev/next (day/week/month views)
  components/
    ui/                   Modal, Field, HebrewDateInput, styles.js (shared button/input classes)
    calendar/             CalendarHeader (nav + tabs), MonthView, DayCell, BookingBar, DayList (week/day), PaidLegend
    stays/                StaysPage ("שהויות" tab: every stay with details)
    booking/              BookingFormModal, BookingViewModal
    checkout/             CheckoutPage (public guest page, no login)
supabase/schema.sql       bookings table, overlap constraint, RLS policy
```

## Domain rules

- Dates are `YYYY-MM-DD` strings everywhere (matches the Postgres `date` column); string comparison is date comparison. Avoid `toISOString()` (UTC shift).
- A booking occupies nights `check_in <= day < check_out`. The check-out day is **free** for a new check-in; its bar ends mid-cell.
- Bookings may not overlap. This is checked in the form (`validateBooking`) and enforced in the DB (`bookings_no_overlap` exclusion constraint; error code `23P01` is mapped to Hebrew in `bookingsApi.js`).
- Status is hidden from the UI (user asked, 2026-11-17): no badge, legend, form field or quick-update button; bar color comes from `cleaning_paid` instead. The `status` column stays; new bookings get `scheduled` (`newBooking`) and edits keep the existing value, because the reminder email filters on `scheduled`.
- Name and phone are required (`validateBooking`; phone = 9-12 digits after stripping spaces/dashes/+). Email is optional.
- Phone numbers are assumed Israeli: leading `0` → `972` for wa.me.
- Deviations from SPEC.md requested by the user: the name field is a general "שם" (not "שם משפחה"), shown without a "משפחת" prefix. The per-booking door code is removed from the UI, emails and WhatsApp; the `door_code` column stays in the DB with its default `1234`, unused. Do not confuse it with `ARRIVAL_CODE` (see Guest emails).

## Design decisions

- Warm Minimalist palette from SPEC.md is defined as Tailwind colors in `tailwind.config.js` (`cream`, `line`, `sage`, `ink`, `muted`, `faint`, `clay`). Use these names, not hex values.
- Borders instead of shadows. Rounded corners: `rounded-2xl` for cards and modals, `rounded-lg` for controls.
- Views (user asked, 2026-12-16): tabs יום / שבוע / חודש / שהויות; opens in month. Month = a **Hebrew** month (`hebrewMonthOf`, prev/next via `shiftHebrewMonth`), padded to full Sunday–Saturday weeks; the grid fills the viewport height. Week/day = `DayList`, one full-width row per day (departing / arriving / staying with times; day view adds phone, payment, notes). No list under the grid; all stays live on the שהויות tab.
- Swipe (user asked): on day/week/month a horizontal swipe (≥60px, mostly horizontal) moves prev/next. Direction follows the RTL arrows: finger moving right = next, left = previous.
- Month bars (`weekBars`): one absolutely positioned `BookingBar` per stay per week row, in half-day units (0–14) so a bar starts mid check-in day and ends mid check-out day with a thick end line (`border-e-[6px]`, full shade); a same-day turnover shows the leaving bar in the first half of the cell and the arriving one in the second. The full name matters to the user: bars are `h-10` and the name wraps to two lines (`line-clamp-2`, `overflow-wrap:anywhere`) instead of truncating; the checkout ✓ sits on the bar's corner so it takes no text space. Lanes stack bars that would overlap; row height grows with lanes (`BAR_TOP`/`BAR_STEP` in rem). Insets use `insetInlineStart` so RTL works.
- Bar color = cleaning payment (`cleaning_paid`): `unpaid` red / `paid` green (Tailwind colors in `tailwind.config.js`). Bars use the light shade as background with the full shade for text and the end line (user found solid fills too dark), same as the week/day rows. Toggle in the form (checkbox) or the view modal button. A ✓ at the bar end = guests confirmed checkout.
- Times: `check_in_time` / `check_out_time` (Postgres `time`, defaults 17:00 / 11:00 in `schema.sql` and `CHECK_IN_TIME`/`CHECK_OUT_TIME` in `booking.js`); `fromRow` in `bookingsApi.js` trims to `HH:MM`. `listBookings` uses `select('*')` so the app still loads if `schema.sql` has not been re-run yet.
- Use logical properties (`ps-`, `pe-`, `border-s`, `rounded-s-`, `text-start`) so RTL is handled automatically. In the header, "previous" is `ChevronRight`.
- The view modal reads the booking from the list by id, so changes show immediately in the open modal.
- Delete asks for a second click instead of `window.confirm`.
- Mobile-first: the app is headed for Android. Below Tailwind's `sm` (640px): short day names, a floating "+" button instead of the header button, modals as bottom sheets, taller inputs with `text-base` (prevents focus zoom). Respect `env(safe-area-inset-bottom)` for anything fixed to the bottom.
- Font: Heebo from Google Fonts (`index.html`).
- Hebrew dates (`lib/hebrewDate.js`) come from the browser's built-in `Intl` Hebrew calendar (`he-IL-u-ca-hebrew-nu-latn`) plus a local `gematria()`; no Hebcal API call. The Hebrew date is primary everywhere (user asked): big day letters in each `DayCell` with the Gregorian day small, Hebrew titles with the Gregorian range as subtitle, Hebrew first in the view modal and stays page. Hebcal is only worth adding if holidays or Shabbat times are wanted.
- The booking form picks dates by Hebrew day/month/year (`ui/HebrewDateInput.jsx`), showing the Gregorian date underneath; the stored value is still `YYYY-MM-DD`. Hebrew→Gregorian uses `hebrewYear()`, which scans a Hebrew year's days once and caches it (Intl only converts Gregorian→Hebrew). Adar ↔ Adar I/II is mapped when switching between regular and leap years.
- Pending (user asked, 2026-11-02): replace guest emails with paid WhatsApp (Meta WhatsApp Cloud API, plain `fetch` from the Edge Function, approved templates for confirmation/reminder) plus a reply bot via webhook. Waiting on: phone number, what the bot should do, whether emails stay as backup.
- Keep files short and logic single-sourced: shared classes in `ui/styles.js`, rules in `lib/`.

## Checkout page (guest confirms departure)

- `?checkout=<checkout_token>` makes `main.jsx` render `CheckoutPage` instead of `AuthGate`/`App`: the 7-item "לפני שיוצאים" checklist (`lib/checkout.js`, wording from the user's info site); the button is enabled when all are ticked.
- DB (`schema.sql`): `checkout_token uuid default gen_random_uuid()` (unique) and `checkout_done_at`. The page has no session, so it uses two `security definer` RPCs granted to anon: `checkout_info(token)` (name, check_out, done_at of that one booking) and `confirm_checkout(token)` (sets `checkout_done_at` once). RLS on the table is unchanged.
- Calendar: the bar (and the week/day row) shows a check icon when `checkout_done_at` is set; the view modal shows the time, or a link to the page. `useBookings` reloads when the app becomes visible again.
- `COLUMNS` in `bookingsApi.js` includes the new columns, so `schema.sql` must be run in Supabase before deploying.

## Guest SMS (in progress, user asked 2026-11-17)

Texts are in `supabase/functions/booking-sms/templates.ts` (function itself not written yet). User's wording changes vs. the emails: confirmation ends "נשלח לכם את כל פרטי הכניסה"; the reminder says "סיסמה:" (value = `ARRIVAL_CODE`) and links to `ARRIVAL_URL` (a different page on the info site), not `INFO_URL`; the checkout SMS links to `SITE_URL?checkout=<token>`.
Replaces the paused emails. Three messages: confirmation on create, reminder the day before at 10:00 (address, arrival code, `INFO_URL`), and on check-out day at 08:00 the checkout-page link. Planned: same Edge Function + trigger + hourly cron pattern, plain `fetch` to the provider. Waiting on the user's choice of provider (comparison given: Vibrate, Micropay, sms4free, Twilio) and sender name.

## Guest emails

**Paused (user asked, 2026-11-12; applied and verified in the user's project 2026-11-17):** `supabase/emails-off.sql` drops the confirmation trigger and unschedules the cron; the function, secrets and columns stay. The app no longer shows sent status and the email field is just "אימייל". To resume: re-run `emails.sql` (it creates the URL secret only if missing, so the `quick-service` URL survives) and restore the sent rows in `BookingViewModal`.

Free, via the user's Gmail (app password) from a Supabase Edge Function; setup steps in README. The user approved `nodemailer` for the function only (not in the frontend bundle).
- Deployed name in the user's project is **`quick-service`** (dashboard auto-name; Supabase can't rename). The Vault secret `booking_emails_url` points to `/functions/v1/quick-service`. The repo folder keeps the name `booking-emails`.
- `supabase/functions/booking-emails/`: `index.ts` (handler, DB queries, Gmail SMTP on port 465 because Edge Functions block 587), `templates.ts` (RTL HTML + text emails).
- `supabase/emails.sql`: pg_net + pg_cron, Vault secrets (function URL and a shared secret sent as `x-function-secret`; the function runs with Verify JWT off), `call_booking_emails()` (execute revoked from anon), confirmation trigger on insert / `update of guest_email`, hourly cron. The function sends reminders only when the Israel-time hour equals `REMINDER_HOUR` (default 10), so DST needs no cron changes.
- Confirmation: name, dates, `INFO_URL` link. Reminder (check-in tomorrow, status `scheduled`): name, dates, address, "קוד הגעה וכניסה" line, `INFO_URL` link.
- `ARRIVAL_CODE` (function secret) is one fixed code for all guests: it unlocks the "הגעה וכניסה" tab on the `INFO_URL` page. It is not the apartment door code and is not stored per booking.
- Reminder timing (Israel time): hourly from `REMINDER_HOUR` (10) until midnight, so it goes out at 10:00 or as soon as a later booking for tomorrow is created. `force: true` sends immediately.
- `confirmation_sent_at` / `reminder_sent_at` make sending idempotent; they are read by the app (shown in the view modal) but never written by it (`toRow` excludes them).
- A booking created after 10:00 for the next day still gets a reminder (hourly window until midnight); one created for the same day does not.
- Open question to the user: `INFO_URL` is one fixed link for now; a per-booking guest page was offered as an alternative.

## Android (PWA)

Personal use only, not for an app store, so it ships as an installable PWA (no Capacitor, no extra libraries):
`public/manifest.webmanifest` + `public/icon-192.png`, `icon-512.png` (also `maskable`), `apple-touch-icon.png`, linked from `index.html`.
Hosting: GitHub Pages, public repo (user's choice; data is protected by auth + RLS, `.env` is gitignored). `.github/workflows/deploy.yml` builds on push to `main` with the three `VITE_*` values from repo Actions secrets. The site lives under `/apartment-calendar/`, so `vite.config.js` uses `base: './'` and the manifest uses relative paths; keep new asset paths relative.
Install: open the Pages URL in Chrome on Android → "Add to Home screen" / "Install app".
No service worker: the data lives in Supabase, so offline mode would not be useful; Chrome no longer requires one to install.
Icons were generated by a throwaway Node script (sage background, cream calendar, content inside the 80% maskable safe zone); to change them, redraw at the same sizes.

## Security

Email + password login via Supabase Auth (part of supabase-js, no extra library). Single user: the manager, created by hand in the Dashboard with public sign-ups turned off.
- `main.jsx` wraps `App` in `AuthGate` (`components/auth/`): demo mode skips auth; otherwise `useSession` → `LoginScreen` until signed in. `App` mounts only after login, so `useBookings` loads with a session.
- RLS in `schema.sql`: `for all to authenticated`. The anon key alone reads nothing. The email function uses the service role and is unaffected.
- Sign-out: small "התנתקות" link at the bottom of `App`. No password reset UI; reset from the Dashboard.
