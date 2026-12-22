import { createFileRoute, Link } from "@tanstack/react-router";
import { RotateCcw, Sun, Moon, Sparkles, BedDouble, Sunrise } from "lucide-react";
import {
  resetDhikr,
  setActivity,
  setDhikrRemaining,
  useDailyProgress,
  type ActivityId,
} from "@/lib/daily-progress";
import { CompleteActivity } from "@/components/daily-progress";
import { SectionBreadcrumb } from "@/components/visitor-guide";
import { z } from "zod";

type CategoryKey = "morning" | "evening" | "prayer" | "sleep" | "waking";
type DhikrItem = { id: string; text: string; repeats: number; note: string; surah?: number };

function sourceFor(id: string) {
  if (id.startsWith("after-prayer-")) return "https://sunnah.com/muslim:596a";
  if (id.startsWith("sleep-") && id !== "sleep-name") return "https://sunnah.com/bukhari:5361";
  const sources: Record<string, string> = {
    bika: "https://sunnah.com/abudawud:5068",
    protection: "https://sunnah.com/abudawud:5088",
    istighfar: "https://sunnah.com/bukhari:6306",
    praise: id.startsWith("waking-")
      ? "https://sunnah.com/bukhari:6314"
      : "https://sunnah.com/muslim:2723a",
    contentment: "https://dorar.net/h/r43BKsXz?osoul=1",
    glory: "https://sunnah.com/tirmidhi:3469",
    ikhlas: "https://sunnah.com/abudawud:5082",
    falaq: "https://sunnah.com/abudawud:5082",
    nas: "https://sunnah.com/abudawud:5082",
    name: "https://sunnah.com/bukhari:6314",
  };
  return sources[id.split("-").at(-1) ?? ""];
}

const categories: { key: CategoryKey; label: string; icon: typeof Sun }[] = [
  { key: "morning", label: "أذكار الصباح", icon: Sun },
  { key: "evening", label: "أذكار المساء", icon: Moon },
  { key: "prayer", label: "بعد الصلاة", icon: Sparkles },
  { key: "sleep", label: "قبل النوم", icon: BedDouble },
  { key: "waking", label: "عند الاستيقاظ", icon: Sunrise },
];

const dhikrGroups: Record<CategoryKey, { title: string; intro: string; items: DhikrItem[] }> = {
  morning: {
    title: "ابدأ صباحك بذكر الله",
    intro: "وردٌ يسير يملأ أول يومك بالسكينة والبركة.",
    items: [
      {
        id: "morning-bika",
        text: "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ.",
        repeats: 1,
        note: "أبو داود · ٥٠٦٨",
      },
      {
        id: "morning-protection",
        text: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.",
        repeats: 3,
        note: "أبو داود · ٥٠٨٨",
      },
      {
        id: "morning-istighfar",
        text: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",
        repeats: 1,
        note: "سيد الاستغفار · البخاري ٦٣٠٦",
      },
      {
        id: "morning-praise",
        text: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.",
        repeats: 1,
        note: "صحيح مسلم · ٢٧٢٣، ضمن ذكر الصباح",
      },
      {
        id: "morning-contentment",
        text: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.",
        repeats: 3,
        note: "ورد التكرار ثلاثًا في روايات اختلف في تصحيحها",
      },
      { id: "morning-glory", text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.", repeats: 100, note: "الترمذي · ٣٤٦٩" },
      {
        id: "morning-ikhlas",
        text: "سورة الإخلاص",
        repeats: 3,
        note: "تُقرأ ثلاث مرات · أبو داود ٥٠٨٢",
        surah: 112,
      },
      {
        id: "morning-falaq",
        text: "سورة الفلق",
        repeats: 3,
        note: "تُقرأ ثلاث مرات · أبو داود ٥٠٨٢",
        surah: 113,
      },
      {
        id: "morning-nas",
        text: "سورة الناس",
        repeats: 3,
        note: "تُقرأ ثلاث مرات · أبو داود ٥٠٨٢",
        surah: 114,
      },
    ],
  },
  evening: {
    title: "اختم مساءك بذكر الله",
    intro: "سكينةٌ للقلب قبل انقضاء النهار وحلول الليل.",
    items: [
      {
        id: "evening-bika",
        text: "اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ.",
        repeats: 1,
        note: "أبو داود · ٥٠٦٨",
      },
      {
        id: "evening-protection",
        text: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.",
        repeats: 3,
        note: "أبو داود · ٥٠٨٨",
      },
      {
        id: "evening-istighfar",
        text: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",
        repeats: 1,
        note: "سيد الاستغفار · البخاري ٦٣٠٦",
      },
      {
        id: "evening-praise",
        text: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.",
        repeats: 1,
        note: "صحيح مسلم · ٢٧٢٣، ضمن ذكر المساء",
      },
      {
        id: "evening-contentment",
        text: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.",
        repeats: 3,
        note: "ورد التكرار ثلاثًا في روايات اختلف في تصحيحها",
      },
      { id: "evening-glory", text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.", repeats: 100, note: "الترمذي · ٣٤٦٩" },
      {
        id: "evening-ikhlas",
        text: "سورة الإخلاص",
        repeats: 3,
        note: "تُقرأ ثلاث مرات · أبو داود ٥٠٨٢",
        surah: 112,
      },
      {
        id: "evening-falaq",
        text: "سورة الفلق",
        repeats: 3,
        note: "تُقرأ ثلاث مرات · أبو داود ٥٠٨٢",
        surah: 113,
      },
      {
        id: "evening-nas",
        text: "سورة الناس",
        repeats: 3,
        note: "تُقرأ ثلاث مرات · أبو داود ٥٠٨٢",
        surah: 114,
      },
    ],
  },
  prayer: {
    title: "أذكارٌ بعد الصلاة",
    intro: "اجعل لسانك رطبًا بذكر الله بعد صلاتك.",
    items: [
      { id: "after-prayer-subhan", text: "سُبْحَانَ اللَّهِ.", repeats: 33, note: "مسلم · ٥٩٦" },
      { id: "after-prayer-hamd", text: "الْحَمْدُ لِلَّهِ.", repeats: 33, note: "مسلم · ٥٩٦" },
      { id: "after-prayer-takbir", text: "اللَّهُ أَكْبَرُ.", repeats: 34, note: "مسلم · ٥٩٦" },
    ],
  },
  sleep: {
    title: "أذكار النوم",
    intro: "ذكرٌ قبل أن تأوي إلى فراشك.",
    items: [
      {
        id: "sleep-name",
        text: "اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا.",
        repeats: 1,
        note: "صحيح البخاري · ٦٣١٤",
      },
      { id: "sleep-subhan", text: "سُبْحَانَ اللَّهِ.", repeats: 33, note: "تسبيح النوم · البخاري ٥٣٦١" },
      { id: "sleep-hamd", text: "الْحَمْدُ لِلَّهِ.", repeats: 33, note: "تسبيح النوم · البخاري ٥٣٦١" },
      { id: "sleep-takbir", text: "اللَّهُ أَكْبَرُ.", repeats: 34, note: "تسبيح النوم · البخاري ٥٣٦١" },
    ],
  },
  waking: {
    title: "ذكر الاستيقاظ",
    intro: "احمد الله على يومٍ جديد.",
    items: [
      {
        id: "waking-praise",
        text: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَمَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ.",
        repeats: 1,
        note: "صحيح البخاري · ٦٣١٤",
      },
    ],
  },
};

export const Route = createFileRoute("/adhkar")({
  validateSearch: z.object({
    time: z.enum(["morning", "evening", "prayer", "sleep", "waking"]).catch("morning"),
  }),
  head: () => ({
    meta: [
      { title: "الأذكار اليومية | نور وذِكر" },
      { name: "description", content: "أذكار الصباح والمساء وما بعد الصلاة مع عدّاد تفاعلي." },
      { property: "og:title", content: "الأذكار اليومية | نور وذِكر" },
      {
        property: "og:description",
        content: "أذكار الصباح والمساء وما بعد الصلاة مع عدّاد تفاعلي.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdhkarPage,
});

function AdhkarPage() {
  const { time: activeCategory } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { dhikrCounts, today } = useDailyProgress();
  const counts = dhikrCounts[today] ?? {};
  const group = dhikrGroups[activeCategory];
  const activity: ActivityId = activeCategory === "prayer" ? "afterPrayer" : activeCategory;

  function countItem(id: string, repeats: number) {
    const remaining = Math.max(0, (counts[id] ?? repeats) - 1);
    setDhikrRemaining(id, remaining);
    if (
      group.items.every((item) =>
        item.id === id ? remaining === 0 : (counts[item.id] ?? item.repeats) === 0,
      )
    ) {
      setActivity(activity, true);
    }
  }
  function resetGroup() {
    resetDhikr(group.items.map((item) => item.id));
    setActivity(activity, false);
  }
  const completedCount = group.items.filter(
    (item) => (counts[item.id] ?? item.repeats) === 0,
  ).length;

  return (
    <div className="page-wrap content-page adhkar-page">
      <SectionBreadcrumb title="الأذكار اليومية" />
      <section className="page-intro adhkar-intro">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" /> ألا بذكر الله تطمئن القلوب
          </p>
          <h1>الأذكار اليومية</h1>
          <p>اختر ورد الوقت المناسب لك، وردّد على مهل. يحفظ العدّاد ما أتممت على هذا الجهاز.</p>
        </div>
        <div className="intro-symbol">
          <Sparkles size={28} aria-hidden="true" />
        </div>
      </section>

      <div className="adhkar-tabs" role="tablist" aria-label="اختر وقت الذكر">
        {categories.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeCategory === key}
            className={`adhkar-tab${activeCategory === key ? " is-active" : ""}`}
            onClick={() => void navigate({ search: { time: key } })}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <section className="adhkar-list-section" aria-labelledby="adhkar-group-title">
        <div className="adhkar-list-heading">
          <div className="adhkar-heading-copy">
            <p className="eyebrow">
              <span className="eyebrow-dot" /> وردك المختار
            </p>
            <h2 id="adhkar-group-title">{group.title}</h2>
            <p>{group.intro}</p>
            <div
              className="adhkar-progress"
              aria-label={`أتممت ${completedCount} من ${group.items.length} أذكار`}
            >
              <div
                className="adhkar-progress-track"
                role="progressbar"
                aria-label="تقدمك في الورد"
                aria-valuemin={0}
                aria-valuemax={group.items.length}
                aria-valuenow={completedCount}
              >
                <span style={{ width: `${(completedCount / group.items.length) * 100}%` }} />
              </div>
              <span>
                {completedCount.toLocaleString("ar-EG")} من{" "}
                {group.items.length.toLocaleString("ar-EG")} أذكار
              </span>
            </div>
          </div>
          <button type="button" className="reset-counts" onClick={resetGroup}>
            <RotateCcw size={16} aria-hidden="true" /> إعادة الأعداد
          </button>
        </div>
        <div className="dhikr-list">
          {group.items.map((item) => {
            const remaining = counts[item.id] ?? item.repeats;
            return (
              <article className="dhikr-card" key={item.id}>
                <div className="dhikr-card-copy">
                  <p className="dhikr-text">{item.text}</p>
                  <div className="dhikr-meta">
                    {sourceFor(item.id) ? (
                      <a href={sourceFor(item.id)} target="_blank" rel="noreferrer">
                        {item.note} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span>{item.note}</span>
                    )}
                  </div>
                  {item.surah && (
                    <Link className="text-link" to="/quran" search={{ surah: item.surah }}>
                      اقرأ السورة ←
                    </Link>
                  )}
                </div>
                <button
                  type="button"
                  className={`dhikr-counter${remaining === 0 ? " is-complete" : ""}`}
                  aria-label={`عدّاد الذكر ${item.id}`}
                  disabled={remaining === 0}
                  onClick={() => countItem(item.id, item.repeats)}
                >
                  <span className="counter-number">{remaining.toLocaleString("ar-EG")}</span>
                  <span className="counter-label">
                    {remaining === 0 ? "أتممت الذكر" : "اضغط للتسبيح"}
                  </span>
                </button>
              </article>
            );
          })}
        </div>
        <div className="reader-completion">
          <CompleteActivity id={activity} />
        </div>
        <p className="adhkar-footnote">
          يُحفظ العدّ لهذا اليوم على جهازك، ويُسجّل الإتمام تلقائيًا عند انتهاء جميع الأذكار.
        </p>
      </section>

      <section className="adhkar-bottom-card">
        <span className="adhkar-bottom-icon">
          <Sparkles size={21} aria-hidden="true" />
        </span>
        <div>
          <h2>الذكر حياةٌ للقلب</h2>
          <p>اختر وردًا يسيرًا وداوم عليه، فالأعمال أحبّها إلى الله أدومها وإن قلّت.</p>
        </div>
        <Link to="/quran" className="text-link">
          اقرأ آية <span aria-hidden="true">←</span>
        </Link>
      </section>
    </div>
  );
}
