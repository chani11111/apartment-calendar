import { useState } from 'react';
import CalendarHeader from './components/calendar/CalendarHeader';
import MonthView from './components/calendar/MonthView';
import DayList from './components/calendar/DayList';
import StaysPage from './components/stays/StaysPage';
import PaidLegend from './components/calendar/PaidLegend';
import BookingFormModal from './components/booking/BookingFormModal';
import BookingViewModal from './components/booking/BookingViewModal';
import { useBookings } from './hooks/useBookings';
import { isMock } from './lib/bookingsApi';
import { supabase } from './supabaseClient';
import { newBooking } from './lib/booking';
import { todayStr } from './lib/dates';
import { shiftView, viewDays, viewTitle } from './lib/views';

export default function App() {
  // view: day | week | month | stays (עמוד כל השהויות). focus: התאריך שהתצוגה נבנית סביבו
  const [view, setView] = useState('month');
  const [focus, setFocus] = useState(todayStr);
  // null | { type: 'form', data } | { type: 'view', id }
  const [modal, setModal] = useState(null);
  const { bookings, loadError, save, remove } = useBookings();

  const stays = view === 'stays';
  const days = stays ? [] : viewDays(view, focus);
  const close = () => setModal(null);
  const openForm = (data) => setModal({ type: 'form', data });
  const openView = (b) => setModal({ type: 'view', id: b.id });
  const addOn = (ds) => openForm(newBooking(ds));
  // ההזמנה המוצגת נקראת מהרשימה, כדי ששינויים יתעדכנו במודאל הפתוח
  const viewing = modal?.type === 'view' && bookings.find((b) => b.id === modal.id);

  return (
    // pb-24 בפלאפון: מקום לכפתור ההוספה הצף
    <div className="mx-auto max-w-5xl px-2 pb-24 pt-4 sm:p-6">
      <CalendarHeader
        view={view} onView={setView} onAdd={() => openForm(newBooking())}
        {...(stays
          ? { title: 'כל השהויות', subtitle: 'לחיצה על שהות פותחת אותה' }
          : {
            ...viewTitle(view, focus),
            onPrev: () => setFocus(shiftView(view, focus, -1)), onNext: () => setFocus(shiftView(view, focus, 1)),
            onToday: () => setFocus(todayStr()),
          })}
      />
      {loadError && <p className="mb-3 rounded-lg bg-clay-light px-3 py-2 text-sm text-clay">{loadError}</p>}
      {isMock && <p className="mb-3 text-xs text-muted">מצב דמו: הנתונים נשמרים בזיכרון בלבד. לחיבור ל-Supabase יש להגדיר מפתחות בקובץ .env</p>}

      {stays ? <StaysPage bookings={bookings} onOpen={openView} />
        : view === 'month' ? <MonthView days={days} bookings={bookings} onAddDay={addOn} onOpen={openView} />
        : <DayList days={days} bookings={bookings} detailed={view === 'day'} onAddDay={addOn} onOpen={openView} />}
      {!stays && <PaidLegend />}

      {!isMock && (
        <button type="button" onClick={() => supabase.auth.signOut()} className="mt-6 text-xs text-muted underline hover:text-ink">
          התנתקות
        </button>
      )}

      {modal?.type === 'form' && (
        <BookingFormModal
          initial={modal.data} bookings={bookings} onClose={close}
          onSave={async (b) => { await save(b); close(); }}
        />
      )}
      {viewing && (
        <BookingViewModal
          booking={viewing} onClose={close}
          onEdit={() => openForm(viewing)}
          onTogglePaid={() => save({ ...viewing, cleaning_paid: !viewing.cleaning_paid })}
          onDelete={async () => { await remove(viewing.id); close(); }}
        />
      )}
    </div>
  );
}
