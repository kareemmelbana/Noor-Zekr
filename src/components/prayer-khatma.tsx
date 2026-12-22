import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { quranSurahs } from "@/data/quran";
import { localDay, setActivity } from "@/lib/daily-progress";

import {
  allocateDay,
  dailyVerseTarget,
  QURAN_VERSE_COUNT as total,
  type KhatmaPlan as Plan,
} from "@/lib/khatma-plan";

const key = "noor-prayer-khatma-v1";
const prayers = ["الفجر", "الظهر", "العصر", "المغرب", "العشاء"];
function locate(number: number) {
  let offset = 0;
  for (const surah of quranSurahs) {
    if (number <= offset + surah.ayahs.length)
      return { surah: surah.number, ayah: number - offset, name: surah.name };
    offset += surah.ayahs.length;
  }
  return { surah: 114, ayah: 6, name: quranSurahs[113]!.name };
}

export function PrayerKhatma() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [today, setToday] = useState("");
  const [duration, setDuration] = useState(30);
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => {
    const tick = () => setToday(localDay());
    tick();
    const timer = window.setInterval(tick, 60000);
    try {
      const value = JSON.parse(localStorage.getItem(key) ?? "null") as Plan | null;
      if (
        value &&
        Number.isInteger(value.days) &&
        value.days >= 1 &&
        value.days <= 365 &&
        Number.isInteger(value.cursor) &&
        value.cursor >= 1 &&
        value.cursor <= total + 1 &&
        /^\d{4}-\d{2}-\d{2}$/.test(value.startDay) &&
        (!value.allocation ||
          (/^\d{4}-\d{2}-\d{2}$/.test(value.allocation.day) &&
            Number.isInteger(value.allocation.start) &&
            Number.isInteger(value.allocation.end)))
      ) {
        setPlan(value);
        setDuration(value.days);
      }
    } catch {
      /* Start with an empty plan. */
    }
    return () => window.clearInterval(timer);
  }, []);
  function save(next: Plan | null) {
    setPlan(next);
    try {
      if (next) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
    } catch {
      /* Keep this session. */
    }
  }
  const allocation = plan && today && plan.cursor <= total ? allocateDay(plan, today) : null;
  const length = allocation ? allocation.end - allocation.start + 1 : 0;
  const slots = allocation
    ? prayers
        .map((name, i) => ({
          name,
          start: allocation.start + Math.floor((length * i) / 5),
          end: allocation.start + Math.floor((length * (i + 1)) / 5) - 1,
        }))
        .filter((slot) => slot.end >= slot.start)
    : [];
  const next = slots.find((slot) => slot.end >= (plan?.cursor ?? 1));
  return (
    <section className="prayer-khatma" aria-label="ورد الختمة على الصلوات">
      <h3>ورد الختمة على الصلوات</h3>
      <p>قسّم القراءة على الصلوات الخمس. إذا انقطعت، نوزّع الباقي تلقائيًا بالوتيرة نفسها تقريبًا.</p>
      {!plan ? (
        <div className="khatma-plan-start">
          <label>
            اختر مدة الختمة
            <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
              {[7, 10, 14, 20, 30, 45, 60, 90, 120, 180, 365].map((n) => (
                <option key={n} value={n}>
                  {n.toLocaleString("ar-EG")} يومًا
                </option>
              ))}
            </select>
          </label>
          <div className="khatma-estimate" aria-live="polite">
            <strong>وردك اليومي التقريبي</strong>
            <span>{dailyVerseTarget(duration).toLocaleString("ar-EG")} آية</span>
            <small>يتغيّر التقدير فور اختيار مدة أخرى، ويمكنك توزيع الورد على اليوم.</small>
          </div>
          <button
            type="button"
            className="secondary-button"
            disabled={!today}
            onClick={() => save({ startDay: today, days: duration, cursor: 1, allocation: null })}
          >
            ابدأ الورد
          </button>
        </div>
      ) : (
        <>
          <div className="khatma-plan-head">
            <div>
              <strong>مدة الخطة</strong>
              <p>غيّرها متى احتجت؛ سيُعاد توزيع ما تبقّى.</p>
            </div>
            <select
              aria-label="مدة خطة الختمة بالأيام"
              value={plan.days}
              onChange={(event) => {
                const days = Number(event.target.value);
                setDuration(days);
                save({ ...plan, days, allocation: null });
              }}
            >
              {[7, 10, 14, 20, 30, 45, 60, 90, 120, 180, 365].map((n) => (
                <option key={n} value={n}>
                  {n.toLocaleString("ar-EG")} يومًا
                </option>
              ))}
            </select>
          </div>
          <p role="status">
            {plan.cursor > total
              ? "أتممت الختمة، تقبّل الله منك."
              : `قرأت ${(((plan.cursor - 1) / total) * 100).toLocaleString("ar-EG", { maximumFractionDigits: 1 })}٪ من الختمة.`}
          </p>
          <progress
            value={plan.cursor - 1}
            max={total}
            className="khatma-progress"
            aria-label="تقدم ورد الختمة"
          />
          {allocation && (
            <p className="khatma-today-target">
              ورد اليوم: {length.toLocaleString("ar-EG")} آية تقريبًا
            </p>
          )}
          <div className="prayer-plan-grid">
            {slots.map((slot) => {
              const start = locate(slot.start),
                end = locate(slot.end);
              const done = plan.cursor > slot.end;
              return (
                <article className="khatma-card" key={slot.name}>
                  <h4>بعد {slot.name}</h4>
                  <p>
                    من {start.name} {start.ayah.toLocaleString("ar-EG")} إلى {end.name}{" "}
                    {end.ayah.toLocaleString("ar-EG")}
                  </p>
                  <div className="khatma-actions">
                    <Link
                      className="text-link"
                      to="/quran"
                      search={{ surah: start.surah, ayah: start.ayah }}
                    >
                      اقرأ الورد
                    </Link>
                    <button
                      type="button"
                      className="secondary-button"
                      disabled={done || next !== slot}
                      onClick={() => {
                        save({ ...plan, cursor: slot.end + 1, allocation });
                        setActivity("quran", true);
                      }}
                    >
                      {done ? "مكتمل" : "أتممت الورد"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="form-note">
            التقسيم تقريبي بحسب عدد الآيات. سجّل الأوراد بالترتيب، ويمكنك المتابعة في يوم آخر.
          </p>
          {confirmReset ? (
            <div className="khatma-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  save(null);
                  setConfirmReset(false);
                }}
              >
                تأكيد إنهاء الخطة
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setConfirmReset(false)}
              >
                إلغاء
              </button>
            </div>
          ) : (
            <button type="button" className="text-link" onClick={() => setConfirmReset(true)}>
              إنهاء الخطة
            </button>
          )}
        </>
      )}
    </section>
  );
}
