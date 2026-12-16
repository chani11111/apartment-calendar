import { CheckCircle2 } from 'lucide-react';

// מידות הפסים בשורת שבוע (rem), משותפות ל-MonthView שמחשב את גובה השורה
export const BAR_TOP = 2.5;   // מתחת למספרי התאריך
export const BAR_STEP = 2.75; // גובה פס (שתי שורות שם) + רווח

// פס שהות אחד בשבוע. מתחיל באמצע יום הכניסה ונגמר באמצע יום היציאה בקו עבה.
// אדום = לא שולם לניקיון, ירוק = שולם. ✓ בפינה = האורחים אישרו יציאה.
// השם נשבר לשתי שורות (גם באמצע מילה ארוכה) כדי שייראה במלואו גם בפס של לילה אחד.
export default function BookingBar({ bar: { b, start, end, lane, fromPrev, toNext }, onOpen }) {
  // רקע בהיר וטקסט בצבע מלא (כמו בתצוגת שבוע); קו היציאה בצבע המלא
  const color = b.cleaning_paid ? 'bg-paid-light text-paid border-paid' : 'bg-unpaid-light text-unpaid border-unpaid';
  return (
    <button
      type="button"
      title={b.guest_name}
      onClick={() => onOpen(b)}
      className={`absolute z-10 flex h-10 items-center px-1 text-[11px] font-semibold leading-tight sm:px-1.5 sm:text-xs ${color}
        ${fromPrev ? '' : 'rounded-s-md'} ${toNext ? '' : 'rounded-e-sm border-e-[6px]'}`}
      style={{
        top: `${BAR_TOP + lane * BAR_STEP}rem`,
        insetInlineStart: `calc(${(start / 14) * 100}% + 1px)`,
        width: `calc(${((end - start) / 14) * 100}% - 2px)`,
      }}
    >
      <span className="line-clamp-2 text-start [overflow-wrap:anywhere]">{b.guest_name}</span>
      {!toNext && b.checkout_done_at && (
        <CheckCircle2 size={14} className="absolute -end-2 -top-1.5 rounded-full bg-white text-paid" aria-label="אישרו יציאה" />
      )}
    </button>
  );
}
