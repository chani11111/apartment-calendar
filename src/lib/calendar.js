import { addDays, parse } from './dates';

// הזמנה תופסת את הלילות מיום הכניסה ועד יום היציאה (לא כולל).
// יום היציאה נשאר פנוי לכניסה חדשה.
export const occupies = (b, ds) => b.check_in <= ds && ds < b.check_out;

// מי נכנס, מי נשאר ומי יוצא ביום מסוים
export const dayBookings = (bookings, ds) => ({
  departing: bookings.filter((b) => b.check_out === ds),
  arriving: bookings.filter((b) => b.check_in === ds),
  staying: bookings.filter((b) => b.check_in < ds && ds < b.check_out),
});

export const weekStart = (ds) => addDays(ds, -parse(ds).getDay());

// שבועות מלאים (ראשון עד שבת) שמכסים את הימים first..last
export function weeksOf(first, last) {
  const weeks = [];
  for (let s = weekStart(first); s <= last; s = addDays(s, 7)) weeks.push(Array.from({ length: 7 }, (_, i) => addDays(s, i)));
  return weeks;
}

// פסי השהויות בשבוע, ביחידות של חצי יום (0..14 מתחילת השבוע):
// פס מתחיל באמצע יום הכניסה ונגמר באמצע יום היציאה, כך שיוצאים ונכנסים באותו יום
// תופסים כל אחד חצי משבצת. lane = השורה של הפס, כדי שפסים חופפים לא יעלו זה על זה.
export function weekBars(week, bookings) {
  const [first, last] = [week[0], week[6]];
  const lanes = [];
  return bookings
    .filter((b) => b.check_in <= last && b.check_out >= first)
    .sort((a, b) => a.check_in.localeCompare(b.check_in))
    .map((b) => {
      const fromPrev = b.check_in < first, toNext = b.check_out > last;
      const start = fromPrev ? 0 : week.indexOf(b.check_in) * 2 + 1;
      const end = toNext ? 14 : week.indexOf(b.check_out) * 2 + 1;
      let lane = lanes.findIndex((e) => e <= start);
      if (lane < 0) lane = lanes.length;
      lanes[lane] = end;
      return { b, start, end, lane, fromPrev, toNext };
    });
}

// שהויות שיש להן לפחות לילה אחד בטווח, לפי סדר הכניסה
export const rangeBookings = (bookings, first, last) =>
  bookings.filter((b) => b.check_in <= last && b.check_out > first).sort((a, b) => a.check_in.localeCompare(b.check_in));

export const findOverlap = (bookings, c) =>
  bookings.find((b) => b.id !== c.id && b.check_in < c.check_out && c.check_in < b.check_out);
