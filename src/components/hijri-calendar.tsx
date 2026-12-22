import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { todayInZone } from "@/lib/prayer-times";
import {
  hijriDateParts,
  hijriMonthDays,
  moveHijriMonth,
  startOfHijriMonth,
} from "@/lib/hijri-calendar";

const monthLabel = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const todayLabel = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const gregorian = new Intl.DateTimeFormat("ar-EG-u-ca-gregory", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const events: Record<string, string> = {
  "1-1": "رأس السنة الهجرية",
  "1-10": "عاشوراء",
  "9-1": "بداية رمضان",
  "10-1": "عيد الفطر",
  "12-9": "يوم عرفة",
  "12-10": "عيد الأضحى",
};
const weekdays = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const shortWeekdays = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];

export function CalendarGuide() {
  const [today, setToday] = useState<Date | null>(null);
  const [month, setMonth] = useState<Date | null>(null);
  useEffect(() => {
    const [y, m, d] = todayInZone("Africa/Cairo").split("-").map(Number);
    if (!y || !m || !d) return;
    const date = new Date(Date.UTC(y, m - 1, d, 12));
    setToday(date);
    setMonth(startOfHijriMonth(date));
  }, []);
  if (!today || !month)
    return (
      <section className="guide-panel">
        <h2>التقويم الهجري</h2>
        <p>جارٍ عرض التقويم…</p>
      </section>
    );
  return (
    <section className="guide-panel calendar-guide">
      <h2>التقويم الهجري</h2>
      <p className="panel-description">اليوم في مصر · {todayLabel.format(today)}</p>
      <div className="calendar-toolbar">
        <button
          type="button"
          className="secondary-button"
          aria-label="الشهر الهجري السابق"
          onClick={() => setMonth(moveHijriMonth(month, -1))}
        >
          <ChevronRight size={18} />
        </button>
        <strong>{monthLabel.format(month)}</strong>
        <button
          type="button"
          className="secondary-button"
          aria-label="الشهر الهجري التالي"
          onClick={() => setMonth(moveHijriMonth(month, 1))}
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={() => setMonth(startOfHijriMonth(today))}
        >
          اليوم
        </button>
      </div>
      <div className="calendar-grid hijri-grid">
        {weekdays.map((name, index) => (
          <strong className="calendar-weekday" key={name} aria-label={name}>
            <span className="weekday-full">{name}</span>
            <span className="weekday-short" aria-hidden="true">
              {shortWeekdays[index]}
            </span>
          </strong>
        ))}
        {Array.from({ length: month.getUTCDay() }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {hijriMonthDays(month).map((date) => {
          const { day, month: number } = hijriDateParts(date);
          const isToday = date.getTime() === today.getTime();
          const event = events[`${number}-${day}`];
          return (
            <div
              key={day}
              className={`calendar-cell${isToday ? " is-today" : ""}`}
              aria-current={isToday ? "date" : undefined}
            >
              <strong>{day.toLocaleString("ar-EG")}</strong>
              <small>{gregorian.format(date)}</small>
              {event && <span>{event}</span>}
            </div>
          );
        })}
      </div>
      <p className="form-note">
        التواريخ وفق تقويم أم القرى، وقد تختلف في مصر بحسب الرؤية الشرعية.
      </p>
    </section>
  );
}
