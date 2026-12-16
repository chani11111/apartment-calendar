import { useRef } from 'react';

// החלקה אופקית באצבע (בפלאפון) למעבר קודם/הבא. מחזיר אירועים לפזר על האלמנט.
// כמו בספר בעברית, "הבא" נמצא משמאל (כמו החץ בכותרת): גרירה ימינה = הבא, שמאלה = הקודם.
// החלקה קצרה, או כזו שרובה אנכית (גלילה רגילה), לא נחשבת.
export function useSwipe(onPrev, onNext) {
  const start = useRef(null);
  return {
    onTouchStart: (e) => { const t = e.touches[0]; start.current = { x: t.clientX, y: t.clientY }; },
    onTouchEnd: (e) => {
      if (!start.current) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.current.x, dy = t.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      (dx > 0 ? onNext : onPrev)();
    },
  };
}
