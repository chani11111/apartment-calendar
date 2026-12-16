import { CheckCircle2 } from 'lucide-react';

// מידות הפסים בשורת שבוע (rem), משותפות ל-WeekRow שמחשב את גובה השורה
export const BAR_TOP = 2.5;   // מתחת למספרי התאריך
export const BAR_STEP = 1.75; // גובה פס + רווח

// פס שהות אחד בשבוע. מתחיל באמצע יום הכניסה ונגמר באמצע יום היציאה בקו מודגש.
// אדום = לא שולם לניקיון, ירוק = שולם. ✓ בסוף = האורחים אישרו יציאה.
export default function BookingBar({ bar: { b, start, end, lane, fromPrev, toNext }, onOpen }) {
  // רקע בהיר וטקסט בצבע מלא (כמו בתצוגת שבוע); קו היציאה בצבע המלא
  const color = b.cleaning_paid ? 'bg-paid-light text-paid border-paid' : 'bg-unpaid-light text-unpaid border-unpaid';
  return (
    <button
      type="button"
      title={b.guest_name}
      onClick={() => onOpen(b)}
      className={`absolute z-10 flex h-6 items-center gap-1 overflow-hidden px-1.5 text-xs font-semibold ${color}
        ${fromPrev ? '' : 'rounded-s-md'} ${toNext ? '' : 'rounded-e-sm border-e-[3px]'}`}
      style={{
        top: `${BAR_TOP + lane * BAR_STEP}rem`,
        insetInlineStart: `calc(${(start / 14) * 100}% + 1px)`,
        width: `calc(${((end - start) / 14) * 100}% - 2px)`,
      }}
    >
      <span className="truncate">{b.guest_name}</span>
      {!toNext && b.checkout_done_at && <CheckCircle2 size={13} className="ms-auto shrink-0" aria-label="אישרו יציאה" />}
    </button>
  );
}
