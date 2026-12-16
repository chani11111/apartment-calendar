import { CheckCircle2, Plus } from 'lucide-react';
import { DAYS, parse, todayStr } from '../../lib/dates';
import { dayBookings, occupies } from '../../lib/calendar';
import { hebrewDate } from '../../lib/hebrewDate';

const KINDS = [
  ['departing', 'יוצאים', (b) => b.check_out_time],
  ['arriving', 'נכנסים', (b) => b.check_in_time],
  ['staying', 'בדירה', () => ''],
];

// שורת אורח: פס צבע לפי תשלום הניקיון, מה קורה היום ובאיזו שעה
function StayLine({ b, label, time, detailed, onOpen }) {
  const paid = b.cleaning_paid;
  return (
    <button
      type="button" onClick={() => onOpen(b)}
      className={`block w-full rounded-lg border-s-4 px-3 py-2 text-start ${paid ? 'border-paid bg-paid-light' : 'border-unpaid bg-unpaid-light'}`}
    >
      <span className="flex items-center gap-2">
        <span className="text-xs text-muted">{label}{time && ` · ${time}`}</span>
        {label === 'יוצאים' && b.checkout_done_at && <CheckCircle2 size={14} className="text-paid" aria-label="אישרו יציאה" />}
      </span>
      <span className="block font-semibold">{b.guest_name}</span>
      {detailed && (
        <span className="mt-1 block space-y-0.5 text-sm text-muted">
          {b.guest_phone && <span className="block" dir="ltr">{b.guest_phone}</span>}
          <span className={`block ${paid ? 'text-paid' : 'text-unpaid'}`}>{paid ? '✓ שולם לניקיון' : 'לא שולם לניקיון'}</span>
          {b.notes && <span className="block whitespace-pre-line">{b.notes}</span>}
        </span>
      )}
    </button>
  );
}

// תצוגת שבוע ויום: יום בכל שורה ברוחב מלא, כך שהשמות והשעות נראים במלואם.
// detailed (תצוגת יום) מוסיף טלפון, תשלום והערות.
export default function DayList({ days, bookings, detailed, onAddDay, onOpen }) {
  const today = todayStr();
  return (
    <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {days.map((ds) => {
        const date = parse(ds), heb = hebrewDate(date), groups = dayBookings(bookings, ds);
        const free = !bookings.some((b) => occupies(b, ds));
        const lines = KINDS.flatMap(([k, label, time]) => groups[k].map((b) => ({ b, label, time: time(b) })));
        return (
          <section key={ds} className="flex gap-3 p-3 sm:p-4">
            <div className="w-14 shrink-0 text-center">
              <div className={`mx-auto inline-flex h-9 min-w-9 items-center justify-center rounded-full px-1 text-lg font-semibold ${ds === today ? 'bg-sage text-white' : ''}`}>
                {heb.dayText}
              </div>
              <div className="text-xs text-muted">{DAYS[date.getDay()]}</div>
              <div className="text-xs text-faint">{date.getDate()}.{date.getMonth() + 1}</div>
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              {lines.map(({ b, label, time }) => (
                <StayLine key={b.id + label} b={b} label={label} time={time} detailed={detailed} onOpen={onOpen} />
              ))}
              {free && (
                <button type="button" onClick={() => onAddDay(ds)} className="flex w-full items-center gap-1 rounded-lg border border-dashed border-line px-3 py-2 text-sm text-muted hover:bg-cream">
                  <Plus size={14} /> פנוי · הוספת שהות
                </button>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
