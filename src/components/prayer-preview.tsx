import { Link } from "@tanstack/react-router";
import { Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { usePrayerPreferences } from "@/lib/prayer-preferences";
import { cities, formatPrayerTime, prayerTimes, todayInZone } from "@/lib/prayer-times";

export function PrayerPreview() {
  const { preferences, update } = usePrayerPreferences();
  const city = cities[preferences.cityIndex] ?? cities[0]!;
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  const day = now ? todayInZone(city.timeZone) : "";
  const times = day
    ? prayerTimes(day, city, preferences.method, preferences.hanafi).filter(
        (_, index) => index !== 1,
      )
    : [];
  const clock = now
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone: city.timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })
        .format(now)
        .split(":")
        .map(Number)
    : [];
  const minutes = (clock[0] ?? 0) * 60 + (clock[1] ?? 0);
  const next = times.find((item) => item.time !== null && item.time * 60 > minutes)?.name;
  const hijri = now
    ? new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
        timeZone: city.timeZone,
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now)
    : "";
  return (
    <section className="prayer-preview" aria-labelledby="prayer-preview-title">
      <div className="prayer-preview-heading">
        <span className="daily-flame">
          <Clock3 size={24} />
        </span>
        <div>
          <p className="eyebrow">{hijri}</p>
          <h2 id="prayer-preview-title">مواقيت اليوم</h2>
        </div>
        <label>
          المدينة{" "}
          <select
            value={preferences.cityIndex}
            onChange={(e) => update({ cityIndex: Number(e.target.value) })}
          >
            {cities.map((item, index) => (
              <option key={item.name} value={index}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="preview-times">
        {times.map(({ name, time }) => (
          <div key={name} className={name === next ? "preview-time is-next" : "preview-time"}>
            <span>{name}</span>
            <strong dir="ltr">{formatPrayerTime(time, preferences.clock)}</strong>
            {name === next && <small>التالية</small>}
          </div>
        ))}
      </div>
      <div className="preview-footer">
        <span>أوقات تقريبية حسب المدينة المختارة.</span>
        <Link to="/guide" search={{ section: "prayer" }}>
          إعدادات المواقيت ←
        </Link>
      </div>
    </section>
  );
}
