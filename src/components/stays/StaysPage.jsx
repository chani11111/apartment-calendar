import { CheckCircle2, Phone } from 'lucide-react';
import { parse, showDate, todayStr } from '../../lib/dates';
import { showHebrewShort } from '../../lib/hebrewDate';

// כרטיס שהות עם כל הפרטים. פס הצבע בצד: אדום = לא שולם לניקיון, ירוק = שולם.
function StayCard({ b, onOpen }) {
  const paid = b.cleaning_paid;
  return (
    <li>
      <button
        type="button" onClick={() => onOpen(b)}
        className={`block w-full rounded-2xl border border-s-[6px] border-line bg-white p-4 text-start hover:bg-cream ${paid ? 'border-s-paid' : 'border-s-unpaid'}`}
      >
        <span className="flex items-start justify-between gap-2">
          <span className="text-base font-semibold">{b.guest_name}</span>
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${paid ? 'bg-paid-light text-paid' : 'bg-unpaid-light text-unpaid'}`}>
            {paid ? '✓ שולם לניקיון' : 'לא שולם לניקיון'}
          </span>
        </span>
        <span className="mt-2 grid grid-cols-2 gap-2 text-sm">
          {[['כניסה', b.check_in, b.check_in_time], ['יציאה', b.check_out, b.check_out_time]].map(([label, ds, time]) => (
            <span key={label}>
              <span className="block text-xs text-muted">{label} · {time}</span>
              <span className="block font-medium">{showHebrewShort(ds)}</span>
              <span className="block text-xs text-muted">{showDate(ds)}</span>
            </span>
          ))}
        </span>
        <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          {b.guest_phone && <span className="inline-flex items-center gap-1" dir="ltr"><Phone size={13} />{b.guest_phone}</span>}
          {b.checkout_done_at && <span className="inline-flex items-center gap-1 text-paid"><CheckCircle2 size={14} /> אישרו יציאה</span>}
        </span>
        {b.notes && <span className="mt-2 block whitespace-pre-line text-sm text-muted">{b.notes}</span>}
      </button>
    </li>
  );
}

// עמוד כל השהויות: קודם הנוכחיות והקרובות (לפי הכניסה), ואחריהן אלה שהסתיימו (האחרונה ראשונה)
export default function StaysPage({ bookings, onOpen }) {
  const today = todayStr();
  const byIn = [...bookings].sort((a, b) => a.check_in.localeCompare(b.check_in));
  const groups = [
    ['נוכחיות וקרובות', byIn.filter((b) => b.check_out >= today)],
    ['הסתיימו', byIn.filter((b) => b.check_out < today).reverse()],
  ];
  if (!bookings.length) return <p className="text-sm text-muted">אין עדיין שהויות.</p>;
  return groups.map(([title, list]) => list.length > 0 && (
    <section key={title} className="mb-6">
      <h2 className="mb-2 text-sm font-semibold text-muted">{title} ({list.length})</h2>
      <ul className="space-y-2">{list.map((b) => <StayCard key={b.id} b={b} onOpen={onOpen} />)}</ul>
    </section>
  ));
}
