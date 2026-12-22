import { useMemo, useState } from "react";
import { Bookmark, Search } from "lucide-react";
import { occasions } from "@/data/occasions";
import { toggleFavoriteDua, useDailyProgress } from "@/lib/daily-progress";

const groups = [...new Set(occasions.map((item) => item.group))];
function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06EDـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .trim();
}

export function OccasionsLibrary() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [limit, setLimit] = useState(12);
  const { favoriteDuas } = useDailyProgress();
  const filtered = useMemo(() => {
    const needle = normalize(query);
    return occasions.filter(
      (item) =>
        (!group || item.group === group) &&
        (!onlySaved || favoriteDuas.includes(item.id)) &&
        (!needle || normalize(`${item.title} ${item.text} ${item.group}`).includes(needle)),
    );
  }, [query, group, onlySaved, favoriteDuas]);
  return (
    <section className="guide-panel occasions-library">
      <h2>موسوعة أذكار المناسبات</h2>
      <p className="panel-description">
        أذكار وأدعية من مصادرها، مرتبة حسب المناسبة. احفظ ما تحتاجه للرجوع إليه.
      </p>
      <div className="occasion-filters">
        <label className="surah-search">
          <Search size={18} />
          <input
            value={query}
            placeholder="ابحث في الأذكار"
            aria-label="ابحث في الأذكار"
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(12);
            }}
          />
        </label>
        <label>
          المناسبة
          <select
            value={group}
            onChange={(e) => {
              setGroup(e.target.value);
              setLimit(12);
            }}
          >
            <option value="">كل المناسبات</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={onlySaved ? "secondary-button is-selected" : "secondary-button"}
          aria-pressed={onlySaved}
          onClick={() => {
            setOnlySaved(!onlySaved);
            setLimit(12);
          }}
        >
          <Bookmark size={17} /> المحفوظة
        </button>
      </div>
      <p className="form-note" role="status">
        {filtered.length.toLocaleString("ar-EG")} ذكر
      </p>
      <div className="occasion-grid">
        {filtered.slice(0, limit).map((item) => {
          const saved = favoriteDuas.includes(item.id);
          return (
            <article className="occasion-card" key={item.id}>
              <div className="occasion-card-top">
                <span>{item.group}</span>
                <button
                  type="button"
                  className={saved ? "favorite-button saved" : "favorite-button"}
                  aria-label={`${saved ? "إزالة" : "حفظ"} ${item.title}`}
                  aria-pressed={saved}
                  onClick={() => toggleFavoriteDua(item.id)}
                >
                  <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
                </button>
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.reference} ↗
              </a>
            </article>
          );
        })}
      </div>
      {!filtered.length && <p className="form-note">لا توجد نتائج. جرّب تغيير البحث أو المناسبة.</p>}
      {limit < filtered.length && (
        <button
          className="secondary-button load-more"
          type="button"
          onClick={() => setLimit((n) => n + 12)}
        >
          عرض المزيد
        </button>
      )}
    </section>
  );
}
