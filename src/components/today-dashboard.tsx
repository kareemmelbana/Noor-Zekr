import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Sun,
  Moon,
  Sparkles,
  Flame,
  MapPin,
  Clock3,
  Check,
  ArrowLeft,
  ChevronDown,
  CalendarDays,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  activityStreak,
  setActivity,
  shiftDay,
  useDailyProgress,
  activities,
} from "@/lib/daily-progress";
import { preferredCity, usePrayerPreferences } from "@/lib/prayer-preferences";
import { VisitorGuide } from "@/components/visitor-guide";
import {
  cities,
  currentWird,
  formatPrayerTime,
  prayerTimes,
  todayInZone,
} from "@/lib/prayer-times";
import { daysUntilRamadan } from "@/lib/ramadan-countdown";

const dailyCards = [
  {
    id: "quran",
    title: "ورد القرآن",
    caption: "تابع القراءة من حيث توقفت",
    icon: BookOpen,
    to: "/quran",
    tone: "sage",
  },
  {
    id: "morning",
    title: "أذكار الصباح",
    caption: "ابدأ يومك بالذكر",
    icon: Sun,
    time: "morning",
    tone: "sand",
  },
  {
    id: "evening",
    title: "أذكار المساء",
    caption: "ورد المساء اليومي",
    icon: Moon,
    time: "evening",
    tone: "blue",
  },
  {
    id: "afterPrayer",
    title: "أذكار الصلاة",
    caption: "أذكار ما بعد الصلاة",
    icon: Sparkles,
    time: "prayer",
    tone: "rose",
  },
] as const;

export function TodayDashboard() {
  const { preferences, update } = usePrayerPreferences();
  const { completed, days, today, streak, lastSurah } = useDailyProgress();
  const city = preferredCity(preferences);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const day = now ? todayInZone(city.timeZone) : "";
  const times = day
    ? prayerTimes(day, city, preferences.method, preferences.hanafi).filter(
        (_, index) => index !== 1,
      )
    : [];
  const parts = now
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone: city.timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      })
        .format(now)
        .split(":")
        .map(Number)
    : [];
  const seconds = (parts[0] ?? 0) * 3600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0);
  const nextIndex = times.findIndex((item) => item.time !== null && item.time * 3600 > seconds);
  const tomorrow = day
    ? prayerTimes(shiftDay(day, 1), city, preferences.method, preferences.hanafi)[0]?.time
    : null;
  const next = !now
    ? null
    : nextIndex >= 0
      ? times[nextIndex]
      : { name: "الفجر غدًا", time: tomorrow ?? null };
  const remaining =
    next?.time == null
      ? null
      : Math.max(0, Math.round(next.time * 3600 - seconds + (nextIndex < 0 ? 86400 : 0)));
  const countdown =
    remaining === null
      ? "—"
      : [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60]
          .map((n) => String(n).padStart(2, "0"))
          .join(":");
  const wird = now ? currentWird(times, seconds / 60) : null;
  const currentPractice = wird
    ? {
        morning: { detail: "حان وقت أذكار الصباح", href: "/adhkar", time: "morning", icon: Sun },
        quran: { detail: "وقت مناسب لورد القرآن", href: "/quran", icon: BookOpen },
        evening: { detail: "حان وقت أذكار المساء", href: "/adhkar", time: "evening", icon: Moon },
        sleep: { detail: "حان وقت أذكار النوم", href: "/adhkar", time: "sleep", icon: Sparkles },
      }[wird]
    : null;
  const dateLabel = now
    ? new Intl.DateTimeFormat("ar-EG", {
        timeZone: city.timeZone,
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(now)
    : "";
  const hijri = now
    ? new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
        timeZone: city.timeZone,
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now)
    : "";
  const ramadanDays = day ? daysUntilRamadan(day) : null;
  const doneCount = dailyCards.filter((card) => completed.includes(card.id)).length;
  return (
    <>
      <div className="today-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" /> لوحة اليوم
          </p>
          <h1>أهلًا بك في نور وذِكر</h1>
        </div>
        <div className="today-date">
          <span className="today-date-label">{dateLabel}</span>
          <div className="today-date-actions">
            <Link
              to="/guide"
              search={{ section: "calendar" }}
              className="ramadan-countdown"
              aria-label={
                ramadanDays === 0
                  ? "نحن في شهر رمضان، افتح التقويم الهجري"
                  : `باقي ${ramadanDays ?? "…"} يومًا على رمضان بحسب التقويم الهجري التقديري`
              }
            >
              <span className="ramadan-countdown-icon" aria-hidden="true">
                <Moon size={19} />
              </span>
              <span className="ramadan-countdown-copy">
                <strong>{ramadanDays === 0 ? "رمضان الحالي" : "العدّ التنازلي لرمضان"}</strong>
                <small>بداية تقديرية وقد تتغير بثبوت الهلال</small>
              </span>
              <span className="ramadan-countdown-number" aria-hidden="true">
                <b>{ramadanDays === 0 ? "بدأ" : (ramadanDays ?? "—").toLocaleString("ar-EG")}</b>
                <small>{ramadanDays === 0 ? "رمضان" : "يوم"}</small>
              </span>
            </Link>
            <Link to="/guide" search={{ section: "calendar" }} className="today-calendar-link">
              <CalendarDays size={22} aria-hidden="true" />
              <span>
                <strong>التقويم الهجري</strong>
                <small>{hijri || "عرض تاريخ اليوم"}</small>
              </span>
            </Link>
          </div>
        </div>
      </div>
      <VisitorGuide />
      <div className="today-top-grid">
        <section className="prayer-hero" aria-labelledby="prayer-hero-title">
          <div className="prayer-hero-pattern" aria-hidden="true" />
          <img
            className="prayer-hero-art"
            src="/mosque-night.svg"
            alt=""
            width="560"
            height="430"
          />
          <div className="prayer-hero-content">
            <div className="prayer-hero-top">
              <div>
                <p className="hero-eyebrow">
                  <Clock3 size={15} /> مواقيت الصلاة
                </p>
                <h2 id="prayer-hero-title">{next?.name ?? "الصلاة القادمة"}</h2>
              </div>
              <div className="next-clock">
                <small>الوقت المتبقي</small>
                <strong dir="ltr">{countdown}</strong>
              </div>
            </div>
            <div className="hero-prayer-times">
              {(now
                ? times
                : ["الفجر", "الظهر", "العصر", "المغرب", "العشاء"].map((name) => ({
                    name,
                    time: null,
                  }))
              ).map(({ name, time }, index) => (
                <div key={name} className={index === nextIndex ? "hero-time active" : "hero-time"}>
                  <span>{name}</span>
                  <strong dir="ltr">{now ? formatPrayerTime(time, preferences.clock) : "—"}</strong>
                </div>
              ))}
            </div>
            <div className="prayer-hero-footer">
              <label>
                <MapPin size={16} />
                <span className="sr-only">المدينة</span>
                <select
                  value={preferences.customCity ? "custom" : preferences.cityIndex}
                  onChange={(e) =>
                    e.target.value === "custom"
                      ? undefined
                      : update({ cityIndex: Number(e.target.value) })
                  }
                >
                  {preferences.customCity && <option value="custom">موقعي الحالي</option>}
                  {cities.map((item, index) => (
                    <option key={item.name} value={index}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </label>
              <Link to="/guide" search={{ section: "prayer" }}>
                كل المواقيت <ArrowLeft size={16} />
              </Link>
            </div>
          </div>
        </section>
        <section className="streak-panel" aria-labelledby="streak-title">
          <div className="streak-panel-top">
            <span className="streak-icon">
              <Flame size={24} />
            </span>
            <span className="eyebrow">مواظبتك اليومية</span>
          </div>
          <div className="streak-number">
            <strong>{streak.toLocaleString("en-EG")}</strong>
            <span id="streak-title">يوم متتالٍ</span>
          </div>
          <p>سجّل وردك كل يوم لتستمر مواظبتك.</p>
          <div className="week-strip" aria-label="نشاط آخر سبعة أيام">
            {Array.from({ length: 7 }, (_, index) => {
              const date = today ? shiftDay(today, index - 6) : "";
              const active = !!date && (days[date]?.length ?? 0) > 0;
              const label = date
                ? new Intl.DateTimeFormat("ar", { weekday: "short", timeZone: "UTC" })
                    .format(new Date(`${date}T12:00:00Z`))
                    .replace("ال", "")
                : "–";
              return (
                <div className="week-day" key={index}>
                  <span
                    className={`week-circle${active ? " done" : ""}${index === 6 ? " current" : ""}`}
                  >
                    {active ? <Check size={16} /> : index === 6 ? <Flame size={15} /> : <span />}
                  </span>
                  <small>{index === 6 ? "اليوم" : label}</small>
                </div>
              );
            })}
          </div>
          <div className="streak-breakdown">
            <span>
              أيام مواظبة الصباح{" "}
              <b>{(today ? activityStreak(days, today, "morning") : 0).toLocaleString("ar-EG")}</b>
            </span>
            <span>
              المساء{" "}
              <b>{(today ? activityStreak(days, today, "evening") : 0).toLocaleString("ar-EG")}</b>
            </span>
          </div>
        </section>
      </div>
      {currentPractice && (
        <section className="current-practice" aria-label="دلوقتي">
          <span className="section-icon">
            <currentPractice.icon size={22} />
          </span>
          <div>
            <p className="eyebrow">دلوقتي</p>
            <strong>{currentPractice.detail}</strong>
          </div>
          {currentPractice.href === "/quran" ? (
            <Link to="/quran" search={{ surah: lastSurah ?? 1 }} className="ritual-open">
              افتح القسم <ArrowLeft size={15} />
            </Link>
          ) : (
            <Link
              to="/adhkar"
              search={{ time: "time" in currentPractice ? currentPractice.time : "morning" }}
              className="ritual-open"
            >
              افتح القسم <ArrowLeft size={15} />
            </Link>
          )}
        </section>
      )}
      <section className="today-rituals" aria-labelledby="ritual-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" /> متابعة يومية
            </p>
            <h2 id="ritual-title">ورد اليوم</h2>
          </div>
          <span className="progress-pill">{doneCount.toLocaleString("ar-EG")} من ٤ مكتمل</span>
        </div>
        <div className="ritual-grid">
          {dailyCards.map((card) => {
            const done = completed.includes(card.id);
            const Icon = card.icon;
            const target =
              "to" in card ? (
                <Link to="/quran" search={{ surah: lastSurah ?? 1 }} className="ritual-open">
                  {card.title} <ArrowLeft size={15} />
                </Link>
              ) : (
                <Link to="/adhkar" search={{ time: card.time }} className="ritual-open">
                  {card.title} <ArrowLeft size={15} />
                </Link>
              );
            return (
              <article className={`ritual-card tone-${card.tone}`} key={card.id}>
                <span className="section-icon">
                  <Icon size={23} />
                </span>
                <div className="ritual-copy">
                  {target}
                  <small>{card.caption}</small>
                </div>
                <button
                  type="button"
                  className={done ? "ritual-check done" : "ritual-check"}
                  aria-label={`${done ? "إلغاء تسجيل" : "سجّل"} ${card.title}`}
                  aria-pressed={done}
                  onClick={() => setActivity(card.id, !done)}
                >
                  <Check size={18} />
                </button>
              </article>
            );
          })}
        </div>
        <p className="storage-note">
          يُحفظ تقدمك على هذا المتصفح. تُحتسب أيام المواظبة عند تسجيل عمل واحد على الأقل يوميًا.
        </p>
      </section>
      <section className="prayer-log" aria-labelledby="prayer-log-title">
        <div>
          <h2 id="prayer-log-title">متابعة الصلوات</h2>
          <p>سجّل الصلاة بعد أدائها.</p>
        </div>
        <div className="prayer-log-buttons">
          {(
            [
              ["fajr", "الفجر"],
              ["dhuhr", "الظهر"],
              ["asr", "العصر"],
              ["maghrib", "المغرب"],
              ["isha", "العشاء"],
            ] as const
          ).map(([id, label]) => {
            const done = completed.includes(id);
            return (
              <button
                type="button"
                key={id}
                aria-pressed={done}
                className={done ? "prayer-log-button done" : "prayer-log-button"}
                onClick={() => setActivity(id, !done)}
              >
                <Check size={16} />
                {label}
              </button>
            );
          })}
        </div>
      </section>
      {today && (
        <details className="dashboard-history">
          <summary>
            سجل المواظبة لآخر ٧ أيام <ChevronDown size={17} />
          </summary>
          <div className="history-grid">
            {Array.from({ length: 7 }, (_, index) => {
              const date = shiftDay(today, index - 6);
              const recorded = days[date] ?? [];
              const label = new Intl.DateTimeFormat("ar-EG", {
                weekday: "short",
                day: "numeric",
                month: "short",
                timeZone: "UTC",
              }).format(new Date(`${date}T12:00:00Z`));
              return (
                <div
                  key={date}
                  className={recorded.length ? "history-day has-activity" : "history-day"}
                >
                  <strong>{label}</strong>
                  <span>
                    {recorded.length
                      ? activities
                          .filter((a) => recorded.includes(a.id))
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
    </>
  );
}
