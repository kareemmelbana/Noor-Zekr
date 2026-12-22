import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Heart, Sparkles, Bookmark, Search } from "lucide-react";
import { CompleteActivity } from "@/components/daily-progress";
import { SectionBreadcrumb } from "@/components/visitor-guide";
import { z } from "zod";
import { quranDuas } from "@/data/quran-duas";
import { useState } from "react";
import { toggleFavoriteDua, useDailyProgress } from "@/lib/daily-progress";

const duas = quranDuas;

const dailyDuas = [
  {
    category: "عند الخروج من المنزل",
    text: "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    reference: "أبو داود · ٥٠٩٥",
    url: "https://sunnah.com/abudawud:5095",
  },
  {
    category: "عند الطعام",
    text: "بِسْمِ اللَّهِ",
    reference: "البخاري · ٥٣٧٦",
    url: "https://sunnah.com/bukhari:5376",
  },
  {
    category: "قبل النوم",
    text: "اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا",
    reference: "البخاري · ٦٣١٤",
    url: "https://sunnah.com/bukhari:6314",
  },
  {
    category: "عند الاستيقاظ",
    text: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَمَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    reference: "البخاري · ٦٣١٤",
    url: "https://sunnah.com/bukhari:6314",
  },
  {
    category: "عند السفر",
    text: "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ ۝ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ",
    reference: "الزخرف · ١٣–١٤",
    url: "https://quran.com/43/13-14",
  },
];

export const Route = createFileRoute("/duas")({
  validateSearch: z.object({ type: z.enum(["quran", "daily"]).catch("quran") }),
  head: () => ({
    meta: [
      { title: "الأدعية | نور وذِكر" },
      { name: "description", content: "أدعيةٌ قرآنية مختارة للسكينة والثبات والمغفرة والتيسير." },
      { property: "og:title", content: "أدعية من القرآن الكريم | نور وذِكر" },
      {
        property: "og:description",
        content: "أدعيةٌ قرآنية مختارة للسكينة والثبات والمغفرة والتيسير.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DuasPage,
});

function DuasPage() {
  const { type } = Route.useSearch();
  const navigate = Route.useNavigate();
  const daily = type === "daily";
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [limit, setLimit] = useState(12);
  const { favoriteDuas } = useDailyProgress();
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06EDـ]/g, "")
      .replace(/[أإآٱ]/g, "ا");
  const results = (daily ? dailyDuas : duas).filter((dua) => {
    const id = `duas:${type}:${dua.reference}`;
    return (
      (!savedOnly || favoriteDuas.includes(id)) &&
      normalize(`${dua.category} ${dua.text}`).includes(normalize(query.trim()))
    );
  });
  return (
    <div className="page-wrap content-page duas-page">
      <SectionBreadcrumb title="الأدعية" />
      <section className="page-intro duas-intro">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" /> وإذا سألك عبادي عني فإني قريب
          </p>
          <h1>الأدعية</h1>
          <p>
            آيات الدعاء من القرآن، وأدعية لمواقف يومك؛ ابحث عمّا تحتاجه واحفظ ما تحب الرجوع إليه.
          </p>
        </div>
        <div className="intro-symbol">
          <Heart size={27} aria-hidden="true" />
        </div>
      </section>

      <div className="adhkar-tabs" aria-label="نوع الدعاء">
        <button
          type="button"
          className={daily ? "adhkar-tab" : "adhkar-tab is-active"}
          aria-pressed={!daily}
          onClick={() => void navigate({ search: { type: "quran" } })}
        >
          أدعية قرآنية
        </button>
        <button
          type="button"
          className={daily ? "adhkar-tab is-active" : "adhkar-tab"}
          aria-pressed={daily}
          onClick={() => void navigate({ search: { type: "daily" } })}
        >
          أدعية الحياة اليومية
        </button>
      </div>
      <div className="duas-note">
        <Sparkles size={18} aria-hidden="true" />
        <p>اجعل دعاءك حاضرًا بيقين، فالله قريبٌ مجيب.</p>
      </div>
      <div className="occasion-filters">
        <label className="surah-search">
          <Search size={18} />
          <input
            aria-label="ابحث في الأدعية"
            placeholder="ابحث في الأدعية"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(12);
            }}
          />
        </label>
        <button
          type="button"
          className={savedOnly ? "secondary-button is-selected" : "secondary-button"}
          aria-pressed={savedOnly}
          onClick={() => {
            setSavedOnly(!savedOnly);
            setLimit(12);
          }}
        >
          <Bookmark size={17} /> المحفوظة
        </button>
      </div>
      <section className="duas-grid" aria-label="أدعية مختارة">
        {results.slice(0, limit).map((dua, index) => (
          <article className="dua-card" key={dua.reference}>
            <div className="dua-card-top">
              <span className="dua-index">{(index + 1).toLocaleString("ar-EG")}</span>
              <span>{dua.category}</span>
              <button
                type="button"
                className="favorite-button"
                aria-label={`حفظ أو إلغاء حفظ ${dua.category}`}
                aria-pressed={favoriteDuas.includes(`duas:${type}:${dua.reference}`)}
                onClick={() => toggleFavoriteDua(`duas:${type}:${dua.reference}`)}
              >
                <Bookmark
                  size={17}
                  fill={
                    favoriteDuas.includes(`duas:${type}:${dua.reference}`) ? "currentColor" : "none"
                  }
                />
              </button>
            </div>
            <p className="dua-text">{daily ? dua.text : `﴿ ${dua.text} ﴾`}</p>
            <div className="dua-card-bottom">
              <a href={dua.url} target="_blank" rel="noreferrer">
                {dua.reference} ↗
              </a>
              <span className="dua-quotes" aria-hidden="true">
                ۞
              </span>
            </div>
          </article>
        ))}
      </section>
      {!results.length && <p className="form-note">لا توجد نتائج مطابقة.</p>}
      {limit < results.length && (
        <button
          type="button"
          className="secondary-button load-more"
          onClick={() => setLimit((n) => n + 12)}
        >
          عرض المزيد
        </button>
      )}
      <div className="reader-completion">
        <CompleteActivity id="dua" />
      </div>
      <div className="duas-bottom-link">
        <span>للمزيد من آيات القرآن الكريم</span>
        <Link to="/quran">
          افتح المصحف <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
