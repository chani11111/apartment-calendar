import { Plus } from 'lucide-react';
import { hebrewDate } from '../../lib/hebrewDate';
import { parse } from '../../lib/dates';

// משבצת יום בתצוגת חודש: תאריך עברי גדול ולועזי קטן. הפסים מצוירים מעליה ב-WeekRow.
// לחיצה על יום שהלילה שלו פנוי פותחת הזמנה חדשה מאותו יום.
export default function DayCell({ ds, inMonth, isToday, free, onAddDay }) {
  const date = parse(ds);
  const heb = hebrewDate(date);
  return (
    <div
      onClick={free ? () => onAddDay(ds) : undefined}
      className={`group min-h-[84px] border-s border-line px-1 pt-1 sm:min-h-[108px] sm:px-1.5 [&:nth-child(7n+1)]:border-s-0
        ${inMonth ? 'bg-white' : 'bg-[#F6F4F0]'} ${free ? 'cursor-pointer sm:hover:bg-cream' : ''}`}
    >
      <div className="flex items-start justify-between gap-0.5">
        <span
          className={`inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full px-1 text-[15px] font-semibold leading-none sm:text-base
            ${isToday ? 'bg-sage text-white' : inMonth ? 'text-ink' : 'text-faint'}`}
        >
          {heb.dayText}
        </span>
        <span className={`pt-1 text-[10px] leading-none sm:text-xs ${inMonth ? 'text-muted' : 'text-faint'}`}>
          {date.getDate()}{date.getDate() === 1 && <span className="hidden sm:inline">.{date.getMonth() + 1}</span>}
        </span>
      </div>
      {free && (
        <Plus size={14} className="mt-1 hidden text-muted opacity-0 transition-opacity group-hover:opacity-100 sm:block" aria-hidden />
      )}
    </div>
  );
}
