import { useEffect, useState } from "react";

export const activities = [
  { id: "quran", label: "ورد القرآن" },
  { id: "morning", label: "أذكار الصباح" },
  { id: "evening", label: "أذكار المساء" },
  { id: "afterPrayer", label: "أذكار بعد الصلاة" },
  { id: "sleep", label: "أذكار النوم" },
  { id: "waking", label: "أذكار الاستيقاظ" },
  { id: "dua", label: "الدعاء" },
  { id: "tasbih", label: "التسبيح" },
  { id: "fajr", label: "الفجر" },
  { id: "dhuhr", label: "الظهر" },
  { id: "asr", label: "العصر" },
  { id: "maghrib", label: "المغرب" },
  { id: "isha", label: "العشاء" },
] as const;
export type ActivityId = (typeof activities)[number]["id"];
type Progress = {
  days: Record<string, ActivityId[]>;
  lastSurah: number | null;
  dhikrCounts: Record<string, Record<string, number>>;
  bookmarks: { surah: number; ayah: number }[];
  favoriteDuas: string[];
  completedJuz: number[];
};
const key = "noor-remembrance-progress-v1";
const eventName = "noor-progress-changed";
const empty = (): Progress => ({
  days: {},
  lastSurah: null,
  dhikrCounts: {},
  bookmarks: [],
  favoriteDuas: [],
  completedJuz: [],
});
let fallback: Progress = empty();
let storageUnavailable = false;

export function localDay(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function shiftDay(day: string, amount: number) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}
function read(): Progress {
  try {
    const raw = localStorage.getItem(key);
    if (storageUnavailable) return fallback;
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    const days: Progress["days"] = {};
    const dhikrCounts: Progress["dhikrCounts"] = {};
    for (const [day, counts] of Object.entries(parsed.dhikrCounts ?? {})) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && counts && typeof counts === "object") {
        dhikrCounts[day] = Object.fromEntries(
          Object.entries(counts).filter(
            ([, count]) => Number.isInteger(count) && count >= 0 && count <= 1000,
          ),
        );
      }
    }
    for (const [day, values] of Object.entries(parsed.days ?? {})) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Array.isArray(values)) {
        days[day] = [...new Set(values.filter((id) => activities.some((a) => a.id === id)))];
      }
    }
    return {
      days,
      dhikrCounts,
      favoriteDuas: Array.isArray(parsed.favoriteDuas)
        ? parsed.favoriteDuas.filter((id) => typeof id === "string")
        : [],
      completedJuz: Array.isArray(parsed.completedJuz)
        ? parsed.completedJuz.filter((n) => Number.isInteger(n) && n >= 1 && n <= 30)
        : [],
      bookmarks: Array.isArray(parsed.bookmarks)
        ? parsed.bookmarks.filter(
            (b) =>
              b &&
              Number.isInteger(b.surah) &&
              b.surah >= 1 &&
              b.surah <= 114 &&
              Number.isInteger(b.ayah) &&
              b.ayah > 0 &&
              b.ayah <= 286,
          )
        : [],
      lastSurah:
        Number.isInteger(parsed.lastSurah) && parsed.lastSurah! >= 1 && parsed.lastSurah! <= 114
          ? parsed.lastSurah!
          : null,
    };
  } catch {
    return fallback;
  }
}
function write(progress: Progress) {
  fallback = progress;
  try {
    localStorage.setItem(key, JSON.stringify(progress));
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
  window.dispatchEvent(new Event(eventName));
}
export function setActivity(id: ActivityId, complete: boolean) {
  const progress = read();
  const day = localDay();
  const current = progress.days[day] ?? [];
  const next = complete ? [...new Set([...current, id])] : current.filter((item) => item !== id);
  write({ ...progress, days: { ...progress.days, [day]: next } });
}
export function saveSurah(number: number) {
  if (number < 1 || number > 114) return;
  const progress = read();
  if (progress.lastSurah !== number) write({ ...progress, lastSurah: number });
}
export function setDhikrRemaining(id: string, remaining: number) {
  const progress = read();
  const day = localDay();
  write({
    ...progress,
    dhikrCounts: {
      ...progress.dhikrCounts,
      [day]: { ...progress.dhikrCounts[day], [id]: Math.max(0, remaining) },
    },
  });
}
export function toggleBookmark(surah: number, ayah: number) {
  const progress = read();
  const exists = progress.bookmarks.some((b) => b.surah === surah && b.ayah === ayah);
  const bookmarks = exists
    ? progress.bookmarks.filter((b) => b.surah !== surah || b.ayah !== ayah)
    : [...progress.bookmarks, { surah, ayah }];
  write({ ...progress, bookmarks });
}
export function toggleFavoriteDua(id: string) {
  const progress = read();
  const favoriteDuas = progress.favoriteDuas.includes(id)
    ? progress.favoriteDuas.filter((item) => item !== id)
    : [...progress.favoriteDuas, id];
  write({ ...progress, favoriteDuas });
}
export function toggleJuz(number: number) {
  if (!Number.isInteger(number) || number < 1 || number > 30) return;
  const progress = read();
  const completedJuz = progress.completedJuz.includes(number)
    ? progress.completedJuz.filter((n) => n !== number)
    : [...progress.completedJuz, number];
  write({ ...progress, completedJuz });
}
export function resetDhikr(ids: string[]) {
  const progress = read();
  const day = localDay();
  const counts = { ...progress.dhikrCounts[day] };
  ids.forEach((id) => delete counts[id]);
  write({ ...progress, dhikrCounts: { ...progress.dhikrCounts, [day]: counts } });
}
export function streakFor(days: Progress["days"], today: string) {
  let cursor = (days[today]?.length ?? 0) > 0 ? today : shiftDay(today, -1);
  let streak = 0;
  while ((days[cursor]?.length ?? 0) > 0) {
    streak++;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}
export function activityStreak(days: Progress["days"], today: string, id: ActivityId) {
  const filtered = Object.fromEntries(
    Object.entries(days).filter(([, values]) => values.includes(id)),
  ) as Progress["days"];
  return streakFor(filtered, today);
}
export function useDailyProgress() {
  const [progress, setProgress] = useState<Progress>(empty);
  const [today, setToday] = useState("");
  useEffect(() => {
    const refresh = () => {
      setProgress(read());
      setToday(localDay());
    };
    refresh();
    window.addEventListener(eventName, refresh);
    window.addEventListener("storage", refresh);
    const timer = window.setInterval(refresh, 60000);
    return () => {
      window.removeEventListener(eventName, refresh);
      window.removeEventListener("storage", refresh);
      window.clearInterval(timer);
    };
  }, []);
  const completed = progress.days[today] ?? [];
  return { ...progress, today, completed, streak: today ? streakFor(progress.days, today) : 0 };
}
