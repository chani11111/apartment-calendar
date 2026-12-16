// מקרא צבעי הפסים
export default function PaidLegend() {
  const item = (cls, label) => (
    <span className="inline-flex items-center gap-1.5"><span className={`h-3 w-5 rounded-sm ${cls}`} aria-hidden />{label}</span>
  );
  return (
    <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
      {item('bg-unpaid', 'לא שולם לניקיון')}
      {item('bg-paid', 'שולם לניקיון')}
      {item('border-e-[3px] border-ink/70 bg-faint', 'קו = שעת היציאה')}
    </div>
  );
}
