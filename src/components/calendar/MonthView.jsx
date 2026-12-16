import { DAYS, DAYS_SHORT, todayStr } from '../../lib/dates';
import { occupies, weekBars, weeksOf } from '../../lib/calendar';
import DayCell from './DayCell';
import BookingBar, { BAR_STEP, BAR_TOP } from './BookingBar';

// לוח החודש העברי: שורת שבוע לכל שבוע, וכל שהות כפס רציף אחד בשורה
export default function MonthView({ days, bookings, onAddDay, onOpen }) {
  const today = todayStr();
  const [first, last] = [days[0], days.at(-1)];
  return (
    // הלוח ממלא את גובה המסך (פחות הכותרת והמקרא), והשבועות מתחלקים בגובה שנשאר
    <div className="flex min-h-[calc(100dvh-11.5rem)] flex-col overflow-hidden rounded-2xl border border-line bg-white sm:min-h-[calc(100dvh-12rem)]">
      <div className="grid grid-cols-7 border-b border-line bg-cream">
        {DAYS.map((n, i) => (
          <div key={n} className="py-2 text-center text-xs text-muted">
            <span className="sm:hidden">{DAYS_SHORT[i]}</span>
            <span className="hidden sm:inline">{n}</span>
          </div>
        ))}
      </div>
      {weeksOf(first, last).map((week) => {
        const bars = weekBars(week, bookings);
        const lanes = Math.max(0, ...bars.map((x) => x.lane + 1));
        return (
          <div
            key={week[0]}
            className="relative grid flex-1 grid-cols-7 border-b border-line last:border-b-0"
            style={{ minHeight: `${BAR_TOP + lanes * BAR_STEP + 0.5}rem` }}
          >
            {week.map((ds) => (
              <DayCell
                key={ds} ds={ds} inMonth={ds >= first && ds <= last} isToday={ds === today}
                free={!bookings.some((b) => occupies(b, ds))} onAddDay={onAddDay}
              />
            ))}
            {bars.map((bar) => <BookingBar key={bar.b.id} bar={bar} onOpen={onOpen} />)}
          </div>
        );
      })}
    </div>
  );
}
