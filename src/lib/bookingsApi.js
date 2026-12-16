import { supabase } from '../supabaseClient';
import { mockBookings } from './mockData';
import { CHECK_IN_TIME, CHECK_OUT_TIME } from './booking';

// מצב דמו: אין מפתחות ב-.env, והנתונים חיים רק ב-state של React
export const isMock = !supabase;

const T = 'bookings';

// select('*') ולא רשימת עמודות: עמודה שעוד לא נוספה ב-schema.sql לא מפילה את הטעינה.
// Postgres מחזיר שעה כ-"17:00:00", והטופס עובד עם "17:00".
const fromRow = (r) => ({
  ...r,
  check_in_time: (r.check_in_time ?? CHECK_IN_TIME).slice(0, 5),
  check_out_time: (r.check_out_time ?? CHECK_OUT_TIME).slice(0, 5),
  cleaning_paid: !!r.cleaning_paid,
});

// רק העמודות שמותר לכתוב (בלי id), ושדות ריקים כ-null.
// *_sent_at נכתבים רק על ידי פונקציית ההודעות, ו-checkout_* רק על ידי מסד הנתונים ודף היציאה.
const toRow = ({ guest_name, guest_phone, guest_email, check_in, check_out, check_in_time, check_out_time, cleaning_paid, status, notes }) => ({
  guest_name, guest_phone: guest_phone || null, guest_email: guest_email || null,
  check_in, check_out, check_in_time, check_out_time, cleaning_paid, status, notes: notes || null,
});

async function query(request) {
  const { data, error } = await request;
  // 23P01: אילוץ החפיפה ב-schema.sql (גיבוי לבדיקה שבטופס)
  if (error) throw new Error(error.code === '23P01' ? 'התאריכים חופפים לשהות קיימת' : error.message);
  return data;
}

export async function listBookings() {
  if (isMock) return mockBookings().map(fromRow);
  return (await query(supabase.from(T).select('*').order('check_in'))).map(fromRow);
}

export async function createBooking(b) {
  if (isMock) return { ...b, id: 'local-' + Date.now() };
  return fromRow(await query(supabase.from(T).insert(toRow(b)).select('*').single()));
}

export async function updateBooking(b) {
  if (isMock) return b;
  return fromRow(await query(supabase.from(T).update(toRow(b)).eq('id', b.id).select('*').single()));
}

export async function deleteBooking(id) {
  if (isMock) return;
  await query(supabase.from(T).delete().eq('id', id));
}

// דף היציאה (בלי התחברות): ההזמנה של הקוד שבקישור, או null אם הקוד לא קיים
export async function getCheckout(token) {
  if (isMock) return { guest_name: 'כהן', check_out: '', done_at: null };
  const rows = await query(supabase.rpc('checkout_info', { token }));
  return rows[0] ?? null;
}

export async function confirmCheckout(token) {
  if (isMock) return new Date().toISOString();
  return query(supabase.rpc('confirm_checkout', { token }));
}
