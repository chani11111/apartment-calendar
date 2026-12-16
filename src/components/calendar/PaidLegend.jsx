// מקרא צבעי הפסים
export default function PaidLegend() {
  const item = (cls, label) => (
    <span className="inline-flex items-center gap-1.5"><span className={`h-3 w-5 rounded-sm border-e-[5px] ${cls}`} aria-hidden />{label}</span>
  );
  return (
    <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
      {item('border-unpaid bg-unpaid-light', 'לא שולם לניקיון')}
      {item('border-paid bg-paid-light', 'שולם לניקיון')}
      <span>קו בסוף הפס = יום היציאה</span>
    </div>
  );
}
