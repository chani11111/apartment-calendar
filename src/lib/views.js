import { addDays, DAYS, MONTHS, parse, showDate } from './dates';
import { hebrewMonthOf, shiftHebrewMonth, showHebrewDate, showHebrewShort } from './hebrewDate';
import { weekStart } from './calendar';

// תצוגות הלוח. focus = התאריך שהתצוגה נבנית סביבו (YYYY-MM-DD).
export const VIEWS = { day: 'יום', week: 'שבוע', month: 'חודש' };
// הלשוניות בראש המסך: תצוגות הלוח ועמוד כל השהויות (שאין בו ניווט בתאריכים)
export const TABS = { ...VIEWS, stays: 'שהויות' };

// הימים שהתצוגה מציגה. בחודש: כל ימי החודש העברי.
export function viewDays(view, focus) {
  if (view === 'day') return [focus];
  if (view === 'week') return Array.from({ length: 7 }, (_, i) => addDays(weekStart(focus), i));
  return hebrewMonthOf(focus).days;
}

export function shiftView(view, focus, n) {
  if (view === 'day') return addDays(focus, n);
  if (view === 'week') return addDays(focus, 7 * n);
  return shiftHebrewMonth(focus, n);
}

const gregMonths = (a, b) => {
  const [x, y] = [parse(a), parse(b)];
  if (x.getMonth() === y.getMonth()) return `${MONTHS[x.getMonth()]} ${x.getFullYear()}`;
  return x.getFullYear() === y.getFullYear()
    ? `${MONTHS[x.getMonth()]}–${MONTHS[y.getMonth()]} ${y.getFullYear()}`
    : `${MONTHS[x.getMonth()]} ${x.getFullYear()} – ${MONTHS[y.getMonth()]} ${y.getFullYear()}`;
};

// כותרת: עברי ראשי, לועזי משני
export function viewTitle(view, focus) {
  const days = viewDays(view, focus);
  const [a, b] = [days[0], days.at(-1)];
  if (view === 'day') return { title: showHebrewDate(parse(a)), subtitle: `יום ${DAYS[parse(a).getDay()]}, ${showDate(a)}` };
  if (view === 'week') return { title: `${showHebrewShort(a)} – ${showHebrewShort(b)}`, subtitle: gregMonths(a, b) };
  const m = hebrewMonthOf(focus);
  return { title: `${m.name} ${m.yearText}`, subtitle: gregMonths(a, b) };
}
