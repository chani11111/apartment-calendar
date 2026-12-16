import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { TABS } from '../../lib/views';
import { ghostBtn, iconBtn, primaryBtn } from '../ui/styles';

// ב-RTL "הקודם" מצביע ימינה ו"הבא" שמאלה.
// כפתור ההוספה: בכותרת במסך רחב, וכפתור צף בתחתית בפלאפון.
// בעמוד השהויות אין ניווט בתאריכים (onPrev ריק).
export default function CalendarHeader({ view, onView, title, subtitle, onPrev, onNext, onToday, onAdd }) {
  return (
    <header className="mb-3 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {onPrev && <button type="button" className={iconBtn} aria-label="הקודם" title="הקודם" onClick={onPrev}><ChevronRight size={18} /></button>}
          <div className={`min-w-0 sm:min-w-[150px] ${onPrev ? 'text-center' : ''}`}>
            <h1 className="truncate text-lg font-semibold leading-tight sm:text-xl">{title}</h1>
            <p className="truncate text-xs text-muted">{subtitle}</p>
          </div>
          {onNext && <button type="button" className={iconBtn} aria-label="הבא" title="הבא" onClick={onNext}><ChevronLeft size={18} /></button>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {onToday && <button type="button" className={ghostBtn} onClick={onToday}>היום</button>}
          <button type="button" className={`${primaryBtn} hidden sm:inline-flex`} onClick={onAdd}><Plus size={18} /> הוספת שהות חדשה</button>
        </div>
      </div>

      <div className="grid grid-cols-4 rounded-lg border border-line bg-white p-0.5 sm:inline-grid" role="tablist" aria-label="תצוגה">
        {Object.entries(TABS).map(([k, label]) => (
          <button
            key={k} type="button" role="tab" aria-selected={view === k} onClick={() => onView(k)}
            className={`rounded-md px-4 py-2 text-sm transition-colors sm:py-1.5 ${view === k ? 'bg-sage text-white' : 'text-muted hover:text-ink'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <button
        type="button" aria-label="הוספת שהות חדשה" onClick={onAdd}
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] end-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-sage text-white hover:bg-sage-dark sm:hidden"
      >
        <Plus size={26} />
      </button>
    </header>
  );
}
