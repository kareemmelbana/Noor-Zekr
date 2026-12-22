import { Link } from "@tanstack/react-router";
import { Check, Flame, BookOpen, ChevronDown } from "lucide-react";
import {
  activities,
  setActivity,
  shiftDay,
  useDailyProgress,
  type ActivityId,
} from "@/lib/daily-progress";

export function DailyDashboard() {
  const { completed, streak, lastSurah, days, today } = useDailyProgress();
  return (
    <section className="daily-dashboard" aria-labelledby="daily-title">
      <div className="daily-summary">
        <span className="daily-flame">
          <Flame size={25} />
        </span>
        <div className="daily-summary-copy">
          <p className="eyebrow">متابعتك الشخصية</p>
          <h2 id="daily-title">وردك اليومي</h2>
          <p>
            أتممت {completed.length.toLocaleString("ar-EG")} من{" "}
            {activities.length.toLocaleString("ar-EG")} أعمال اليوم
          </p>
        </div>
        <div className="streak-badge">
          <strong>{streak.toLocaleString("ar-EG")}</strong>
          <span>يوم متتالٍ</span>
        </div>
        <Link className="resume-link" to="/quran" search={{ surah: lastSurah ?? 1 }}>
          <BookOpen size={17} />
          {lastSurah ? "متابعة القراءة" : "ابدأ القراءة"}
        </Link>
      </div>
      <div
        className="daily-track"
        role="progressbar"
        aria-label="تقدم اليوم"
        aria-valuemin={0}
        aria-valuemax={activities.length}
        aria-valuenow={completed.length}
      >
        <span style={{ width: `${(completed.length / activities.length) * 100}%` }} />
      </div>
      <details className="daily-details">
        <summary>
          سجّل أعمال اليوم <ChevronDown size={17} />
        </summary>
        <div className="activity-grid">
          {activities.map(({ id, label }) => {
            const checked = completed.includes(id);
            return (
              <button
                key={id}
                type="button"
                className={checked ? "activity-item checked" : "activity-item"}
                aria-pressed={checked}
                onClick={() => setActivity(id, !checked)}
              >
                <span className="activity-check">{checked && <Check size={15} />}</span>
                {label}
              </button>
            );
          })}
        </div>
      </details>
      {today && (
        <details className="daily-details history-details">
          <summary>
            سجل آخر ٧ أيام <ChevronDown size={17} />
          </summary>
          <div className="history-grid">
            {Array.from({ length: 7 }, (_, index) => {
              const day = shiftDay(today, index - 6);
              const items = days[day] ?? [];
              const label = new Intl.DateTimeFormat("ar", {
                weekday: "short",
                day: "numeric",
                month: "short",
                timeZone: "UTC",
              }).format(new Date(`${day}T12:00:00Z`));
              return (
                <div
                  key={day}
                  className={items.length ? "history-day has-activity" : "history-day"}
                >
                  <strong>{label}</strong>
                  <span>
                    {items.length
                      ? activities
                          .filter((a) => items.includes(a.id))
                          .map((a) => a.label)
                          .join("، ")
                      : "لا تسجيل"}
                  </span>
                </div>
              );
            })}
          </div>
        </details>
      )}
      <p className="storage-note">
        يُحفظ تقدمك في هذا المتصفح. تستمر أيام المواظبة عند تسجيل عمل واحد على الأقل كل يوم.
      </p>
    </section>
  );
}

export function CompleteActivity({ id }: { id: ActivityId }) {
  const { completed } = useDailyProgress();
  const done = completed.includes(id);
  return (
    <button
      type="button"
      className={`complete-activity${done ? " is-done" : ""}`}
      aria-pressed={done}
      onClick={() => setActivity(id, !done)}
    >
      <Check size={18} />
      {done ? "تم تسجيله اليوم" : "سجّل الإتمام اليوم"}
    </button>
  );
}
