import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Search, Bookmark } from "lucide-react";
import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { z } from "zod";
import { quranSurahs } from "@/data/quran";
import { CompleteActivity } from "@/components/daily-progress";
import { SectionBreadcrumb } from "@/components/visitor-guide";
import { saveSurah, useDailyProgress } from "@/lib/daily-progress";
import { QuranStudy } from "@/components/quran-study";

const quranSearchSchema = z.object({
  q: z.string().optional(),
  surah: z.coerce.number().optional(),
  ayah: z.coerce.number().int().positive().optional(),
});

export const Route = createFileRoute("/quran")({
  validateSearch: quranSearchSchema,
  head: () => ({
    meta: [
      { title: "القرآن الكريم | نور وذِكر" },
      { name: "description", content: "تصفّح سور القرآن الكريم واقرأ آياته بالرسم العثماني." },
      { property: "og:title", content: "القرآن الكريم | نور وذِكر" },
      {
        property: "og:description",
        content: "تصفّح سور القرآن الكريم واقرأ آياته بالرسم العثماني.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuranPage,
});

function normalizeArabic(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .trim();
}

function verseText(text: string, surah: number, verse: number) {
  if (surah === 1 || surah === 9 || verse !== 1) return text;
  const words = text.trim().split(/\s+/);
  const prefix = normalizeArabic(words.slice(0, 4).join(" ")).replace(/ٱ/g, "ا");
  return prefix === "بسم الله الرحمن الرحيم" ? words.slice(4).join(" ") : text;
}

function QuranPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { bookmarks } = useDailyProgress();
  const [indexOpen, setIndexOpen] = useState(false);
  const query = search.q ?? "";
  const selected = quranSurahs.find((surah) => surah.number === search.surah) ?? quranSurahs[0];
  useEffect(() => {
    if (selected) saveSurah(selected.number);
  }, [selected]);
  useEffect(() => {
    if (search.ayah && selected)
      document.getElementById(`ayah-${search.ayah}`)?.scrollIntoView?.({ block: "center" });
  }, [search.ayah, selected]);
  const filteredSurahs = useMemo(() => {
    const needle = normalizeArabic(query);
    if (!needle) return quranSurahs;
    return quranSurahs.filter((surah) => normalizeArabic(surah.name).includes(needle));
  }, [query]);

  if (!selected)
    return (
      <div className="page-wrap">
        <p>تعذّر تحميل فهرس السور.</p>
      </div>
    );

  const selectedIndex = quranSurahs.findIndex((surah) => surah.number === selected.number);
  const previous = selectedIndex > 0 ? (quranSurahs[selectedIndex - 1] ?? null) : null;
  const next =
    selectedIndex < quranSurahs.length - 1 ? (quranSurahs[selectedIndex + 1] ?? null) : null;

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    const value = event.currentTarget.value;
    void navigate({ search: { q: value || undefined, surah: search.surah } });
  }

  return (
    <div className="page-wrap content-page quran-page">
      <SectionBreadcrumb title="القرآن الكريم" />
      <section className="page-intro quran-intro">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" /> كلام الله نورٌ للقلوب
          </p>
          <h1>القرآن الكريم</h1>
          <p>ابدأ بآية، وخذ من يومك ما تيسّر. اقرأ على مهل، استمع، واحفظ موضعك لتعود إليه.</p>
        </div>
        <div className="quran-stat">
          <span>١١٤</span>
          <small>سورةً مباركة</small>
        </div>
      </section>

      <details className="bookmark-list">
        <summary>
          <Bookmark size={18} /> الآيات المحفوظة ({bookmarks.length.toLocaleString("ar-EG")})
        </summary>
        {bookmarks.length ? (
          <div className="bookmark-links">
            {bookmarks.map(({ surah, ayah }) => (
              <Link key={`${surah}-${ayah}`} to="/quran" search={{ surah, ayah }}>
                {quranSurahs[surah - 1]?.name} · {ayah.toLocaleString("ar-EG")}
              </Link>
            ))}
          </div>
        ) : (
          <p>اضغط رقم الآية في المصحف لحفظها هنا.</p>
        )}
      </details>

      <div className="quran-layout">
        <aside className="quran-sidebar" aria-label="فهرس سور القرآن">
          <button
            type="button"
            className="mobile-index-toggle"
            aria-expanded={indexOpen}
            aria-controls="surah-index"
            onClick={() => setIndexOpen(!indexOpen)}
          >
            <BookOpen size={18} /> {indexOpen ? "إغلاق فهرس السور" : "فتح فهرس السور"}
          </button>
          <div id="surah-index" className={`surah-index-content${indexOpen ? " is-open" : ""}`}>
            <div className="sidebar-title-row">
              <div>
                <h2>فهرس السور</h2>
                <span>{filteredSurahs.length} سورة</span>
              </div>
              <BookOpen size={20} aria-hidden="true" />
            </div>
            <label className="surah-search">
              <Search size={17} aria-hidden="true" />
              <input
                aria-label="ابحث عن سورة"
                value={query}
                onChange={handleSearch}
                placeholder="ابحث عن سورة..."
              />
            </label>
            <div className="surah-list">
              {filteredSurahs.map((surah) => (
                <Link
                  key={surah.number}
                  to="/quran"
                  search={{ q: query || undefined, surah: surah.number }}
                  aria-label={`افتح سورة ${surah.name}`}
                  className={`surah-option${selected.number === surah.number ? " is-selected" : ""}`}
                  onClick={() => setIndexOpen(false)}
                >
                  <span className="surah-order">{surah.number.toLocaleString("ar-EG")}</span>
                  <span className="surah-option-copy">
                    <strong>{surah.name.replace(/^سُورَةُ\s*/, "")}</strong>
                  </span>
                  <span className="surah-ayah-count">
                    {surah.ayahs.length.toLocaleString("ar-EG")} آية
                  </span>
                </Link>
              ))}
              {filteredSurahs.length === 0 && (
                <p className="empty-search">لا توجد سورة بهذا الاسم.</p>
              )}
            </div>
          </div>
        </aside>

        <article className="quran-reader" aria-label={`مصحف سورة ${selected.name}`}>
          <div className="reader-topline">
            <span className="reader-chip">
              {selected.revelationType === "Meccan" ? "مكية" : "مدنية"}
            </span>
            <span>{selected.ayahs.length.toLocaleString("ar-EG")} آية</span>
          </div>
          <header className="surah-heading">
            <span className="surah-heading-ornament" aria-hidden="true">
              ۞
            </span>
            <p>سورة</p>
            <h2>{selected.name.replace(/^سُورَةُ\s*/, "")}</h2>
            {selected.number !== 1 && selected.number !== 9 && (
              <p className="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
            )}
          </header>
          <QuranStudy
            key={`${selected.number}-${search.ayah ?? 1}`}
            surah={selected}
            initialAyah={search.ayah}
            bookmarks={bookmarks}
            verseText={verseText}
          />
          <div className="reader-completion">
            <CompleteActivity id="quran" />
          </div>
          <div className="reader-navigation">
            {previous ? (
              <Link to="/quran" search={{ q: query || undefined, surah: previous.number }}>
                السورة السابقة
              </Link>
            ) : (
              <span />
            )}
            <a href="https://alquran.cloud/" target="_blank" rel="noreferrer">
              مصدر النص القرآني
            </a>
            {next ? (
              <Link to="/quran" search={{ q: query || undefined, surah: next.number }}>
                السورة التالية
              </Link>
            ) : (
              <span />
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
