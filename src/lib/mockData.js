import { fmt } from './dates';

// הזמנות דמו סביב היום. כהן יוצאים ולוי נכנסים באותו יום, כדי לראות מעבר בין אורחים.
export function mockBookings() {
  const t = new Date();
  const d = (n) => fmt(new Date(t.getFullYear(), t.getMonth(), t.getDate() + n));
  return [
    { id: 'm1', guest_name: 'כהן',   guest_phone: '0501234567', guest_email: 'cohen@example.com', check_in: d(-6), check_out: d(-3), cleaning_paid: true,  notes: '', checkout_done_at: new Date().toISOString() },
    { id: 'm2', guest_name: 'דובער וגאולה', guest_phone: '0527654321', check_in: d(-3), check_out: d(1),  cleaning_paid: false, notes: 'ביקשו צ׳ק-אין מאוחר', check_in_time: '20:00' },
    { id: 'm3', guest_name: 'משפחת ביטון', guest_phone: '0541112233', check_in: d(4),  check_out: d(9),  cleaning_paid: false, notes: 'משפחה עם שני ילדים' },
    { id: 'm4', guest_name: 'אברהם', guest_phone: '0589998877', guest_email: 'avraham@example.com', check_in: d(12), check_out: d(13), cleaning_paid: true, notes: '' },
  ];
}
