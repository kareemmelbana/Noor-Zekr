import { Link } from "@tanstack/react-router";
import { BookOpen, Check } from "lucide-react";
import { quranSurahs } from "@/data/quran";
import { toggleJuz, useDailyProgress } from "@/lib/daily-progress";
import { PrayerKhatma } from "@/components/prayer-khatma";

const starts = [
  [1, 1],
  [2, 142],
  [2, 253],
  [3, 93],
  [4, 24],
  [4, 148],
  [5, 82],
  [6, 111],
  [7, 88],
  [8, 41],
  [9, 93],
  [11, 6],
  [12, 53],
  [15, 1],
  [17, 1],
  [18, 75],
  [21, 1],
  [23, 1],
  [25, 21],
  [27, 56],
  [29, 46],
  [33, 31],
  [36, 28],
  [39, 32],
  [41, 47],
  [46, 1],
  [51, 31],
  [58, 1],
  [67, 1],
  [78, 1],
] as const;

export function KhatmaGuide() {
  const { completedJuz } = useDailyProgress();
  const count = new Set(completedJuz).size;
  return (
    <section className="guide-panel">
      <h2>خطة ختمة القرآن</h2>
      <PrayerKhatma />
      <h3>متابعة الأجزاء</h3>
      <p className="panel-description">
        اقرأ بالوتيرة التي تناسبك، وسجّل كل جزء تنتهي منه على جهازك.
      </p>
      <p role="status">أتممت {count.toLocaleString("ar-EG")} من ٣٠ جزءًا</p>
      <progress className="khatma-progress" value={count} max={30} aria-label="تقدم الختمة" />
      <div className="khatma-grid">
        {starts.map(([surah, ayah], index) => {
          const number = index + 1;
          const done = completedJuz.includes(number);
          const name = quranSurahs.find((item) => item.number === surah)?.name;
          return (
            <article className="khatma-card" key={number}>
              <h3>الجزء {number.toLocaleString("ar-EG")}</h3>
              <p>
                يبدأ من {name}، آية {ayah.toLocaleString("ar-EG")}
              </p>
              <div className="khatma-actions">
                <Link className="text-link" to="/quran" search={{ surah, ayah }}>
                  <BookOpen size={16} /> اقرأ
                </Link>
                <button
                  type="button"
                  className="secondary-button"
                  aria-pressed={done}
                  onClick={() => toggleJuz(number)}
                >
                  <Check size={16} /> {done ? "تمّ، تراجع" : "أتممت الجزء"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
