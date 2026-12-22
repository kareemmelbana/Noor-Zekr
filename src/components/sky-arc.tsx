import { Link } from "@tanstack/react-router";

type Props = {
  times: { name: string; time: number | null }[];
  seconds: number;
  friday: boolean;
};

export function SkyArc({ times, seconds, friday }: Props) {
  const hour = seconds / 3600;
  const [fajr = 5, dhuhr = 12, asr = 15, maghrib = 18, isha = 19.5] = times.map(
    (t) => t.time ?? undefined,
  );
  const point = (value: number) => {
    const f = Math.min(1, Math.max(0, (value - fajr) / (isha - fajr)));
    return { x: 170 + 140 * Math.cos(f * Math.PI), y: 150 - 130 * Math.sin(f * Math.PI) };
  };
  const night = hour < fajr || hour >= isha;
  const sun = point(hour);
  const wird =
    hour >= fajr && hour < dhuhr
      ? { title: "أذكار الصباح", time: "morning" as const }
      : hour >= dhuhr && hour < asr
        ? { title: "أذكار بعد الصلاة", time: "prayer" as const }
        : hour >= asr && hour < isha
          ? { title: "أذكار المساء", time: "evening" as const }
          : { title: "أذكار النوم", time: "sleep" as const };
  return (
    <>
      <svg className="sky-arc" viewBox="0 0 340 165" aria-hidden="true">
        <path className="sky-track" d="M310 150A140 130 0 0 0 30 150" />
        <line className="sky-horizon" x1="10" x2="330" y1="150" y2="150" />
        {times.map((t) => {
          if (t.time === null) return null;
          const p = point(t.time);
          return <circle key={t.name} className="sky-dot" cx={p.x} cy={p.y} r="5" />;
        })}
        {times.length > 0 && !night && <circle className="sky-sun" cx={sun.x} cy={sun.y} r="11" />}
        {times.length > 0 && night && (
          <path className="sky-moon" d="M178 45a22 22 0 1 0 16 36 18 18 0 0 1-16-36z" />
        )}
      </svg>
      {times.length > 0 && (
        <div className="sky-wird">
          <span>وِرد هذا الوقت</span>
          <Link to="/adhkar" search={{ time: wird.time }}>
            {wird.title}
          </Link>
          {friday && (
            <Link to="/quran" search={{ surah: 18 }}>
              سورة الكهف
            </Link>
          )}
        </div>
      )}
    </>
  );
}
