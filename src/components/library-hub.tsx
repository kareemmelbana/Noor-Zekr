import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  BookOpen,
  BookMarked,
  Bookmark,
  Heart,
  Sun,
  Moon,
  Sunrise,
  BedDouble,
  Sparkles,
  CircleDot,
  Clock3,
  Compass,
  BookText,
  Landmark,
  ScrollText,
  LibraryBig,
  CalendarDays,
  Coins,
  Star,
  HandHeart,
  ArrowLeft,
  Layers3,
  Search,
} from "lucide-react";

type Destination =
  | { kind: "quran"; surah?: number }
  | { kind: "adhkar"; time: "morning" | "evening" | "prayer" | "sleep" | "waking" }
  | { kind: "dua"; type: "quran" | "daily" }
  | {
      kind: "guide";
      section:
        | "prayer"
        | "qibla"
        | "tasbih"
        | "hadith"
        | "seerah"
        | "fiqh"
        | "calendar"
        | "ramadan"
        | "zakat"
        | "salah"
        | "names"
        | "occasions"
        | "khatma";
    };
type Item = { title: string; icon: typeof BookOpen; destination: Destination };
const descriptions: Record<string, string> = {
  "المصحف الكامل": "اقرأ السور والآيات، واحفظ موضعًا بالضغط على رقم الآية.",
  "خطة الختمة": "تابع الأجزاء الثلاثين وسجّل ما أتممته بالوتيرة المناسبة لك.",
  "سورة الكهف": "افتح السورة مباشرة للقراءة أو الاستماع عند الاتصال.",
  "سورة الإخلاص": "اقرأ سورة الإخلاص وانتقل بعدها إلى السور التالية.",
  "أدعية قرآنية": "آيات تتضمن الدعاء، مع اسم السورة ورقم الآية.",
  "أذكار الصباح": "اقرأ ورد الصباح وتابع عدد مرات كل ذكر.",
  "أذكار المساء": "اقرأ ورد المساء وسجّل تقدّمك فيه.",
  "أذكار النوم": "أذكار تقال قبل النوم مع عدّاد للتسبيح.",
  "أذكار الاستيقاظ": "تعرّف على الذكر الوارد عند الاستيقاظ.",
  "بعد الصلاة": "أذكار بعد الصلاة مع عدد التكرارات.",
  "أذكار المناسبات": "ابحث عن أذكار الطعام والمنزل والمسجد وغيرها.",
  "المسبحة الإلكترونية": "عدّ التسبيح وأضف ذكرًا من اختيارك.",
  "مواقيت الصلاة": "اختر مدينتك وطريقة الحساب ونظام عرض الوقت.",
  "اتجاه القبلة": "اعرف زاوية اتجاه الكعبة من موقعك المختار.",
  "تعلّم الصلاة": "راجع خطوات الصلاة وعدد ركعات الفروض.",
  "الفقه الميسّر": "اقرأ مدخلًا مختصرًا للطهارة والصلاة والصيام.",
  "أدعية الحياة اليومية": "تصفّح أدعية مأثورة لمواقف يومية واحفظ المفضلة.",
  "رمضان والصيام": "راجع آيات الصيام وروابط المواقيت والتقويم.",
  "التقويم الهجري": "شاهد التواريخ الهجرية والميلادية والمناسبات.",
  "زكاة المال": "احسب تقدير زكاة المال وفق المبلغ وسعر الذهب المدخلين.",
  "الحديث الشريف": "اقرأ أحاديث مختارة وارجع إلى مصادرها.",
  "السيرة النبوية": "تعرّف على محطات مختصرة من سيرة النبي ﷺ.",
  "أسماء الله الحسنى": "تصفّح أسماء مختارة وافتح الآية التي ورد فيها كل اسم.",
};
function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06EDـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .trim();
}
const groups: { title: string; description: string; tone: string; items: Item[] }[] = [
  {
    title: "القرآن الكريم",
    description: "القراءة والأوراد القرآنية",
    tone: "sage",
    items: [
      { title: "المصحف الكامل", icon: BookOpen, destination: { kind: "quran" } },
      { title: "خطة الختمة", icon: BookMarked, destination: { kind: "guide", section: "khatma" } },
      { title: "سورة الكهف", icon: BookMarked, destination: { kind: "quran", surah: 18 } },
      { title: "سورة الإخلاص", icon: Bookmark, destination: { kind: "quran", surah: 112 } },
      { title: "أدعية قرآنية", icon: Heart, destination: { kind: "dua", type: "quran" } },
    ],
  },
  {
    title: "الأذكار والتسبيح",
    description: "أذكار كل وقت من اليوم",
    tone: "sand",
    items: [
      { title: "أذكار الصباح", icon: Sun, destination: { kind: "adhkar", time: "morning" } },
      { title: "أذكار المساء", icon: Moon, destination: { kind: "adhkar", time: "evening" } },
      { title: "أذكار النوم", icon: BedDouble, destination: { kind: "adhkar", time: "sleep" } },
      { title: "أذكار الاستيقاظ", icon: Sunrise, destination: { kind: "adhkar", time: "waking" } },
      { title: "بعد الصلاة", icon: Sparkles, destination: { kind: "adhkar", time: "prayer" } },
      {
        title: "أذكار المناسبات",
        icon: HandHeart,
        destination: { kind: "guide", section: "occasions" },
      },
      {
        title: "المسبحة الإلكترونية",
        icon: CircleDot,
        destination: { kind: "guide", section: "tasbih" },
      },
    ],
  },
  {
    title: "الصلاة والقبلة",
    description: "أدوات تعينك على الصلاة",
    tone: "blue",
    items: [
      { title: "مواقيت الصلاة", icon: Clock3, destination: { kind: "guide", section: "prayer" } },
      { title: "اتجاه القبلة", icon: Compass, destination: { kind: "guide", section: "qibla" } },
      { title: "تعلّم الصلاة", icon: BookText, destination: { kind: "guide", section: "salah" } },
    ],
  },
  {
    title: "الدعاء والعبادات",
    description: "أدعية ومناسبات وأدوات",
    tone: "rose",
    items: [
      {
        title: "أدعية الحياة اليومية",
        icon: HandHeart,
        destination: { kind: "dua", type: "daily" },
      },
      { title: "رمضان والصيام", icon: Moon, destination: { kind: "guide", section: "ramadan" } },
      {
        title: "التقويم الهجري",
        icon: CalendarDays,
        destination: { kind: "guide", section: "calendar" },
      },
      { title: "زكاة المال", icon: Coins, destination: { kind: "guide", section: "zakat" } },
    ],
  },
  {
    title: "المكتبة الإسلامية",
    description: "قراءات في الحديث والسيرة والفقه",
    tone: "sage",
    items: [
      {
        title: "الحديث الشريف",
        icon: ScrollText,
        destination: { kind: "guide", section: "hadith" },
      },
      {
        title: "السيرة النبوية",
        icon: Landmark,
        destination: { kind: "guide", section: "seerah" },
      },
      { title: "الفقه الميسّر", icon: LibraryBig, destination: { kind: "guide", section: "fiqh" } },
      { title: "أسماء الله الحسنى", icon: Star, destination: { kind: "guide", section: "names" } },
    ],
  },
];

function ItemLink({ item }: { item: Item }) {
  const { destination: dest, icon: Icon, title } = item;
  const content = (
    <>
      <span className="library-icon">
        <Icon size={21} strokeWidth={1.7} />
      </span>
      <span className="library-link-copy">
        <strong>{title}</strong>
        <small>{descriptions[title]}</small>
      </span>
      <ArrowLeft className="library-arrow" size={15} />
    </>
  );
  const className = "library-link";
  if (dest.kind === "quran")
    return (
      <Link className={className} to="/quran" search={{ surah: dest.surah }}>
        {content}
      </Link>
    );
  if (dest.kind === "adhkar")
    return (
      <Link className={className} to="/adhkar" search={{ time: dest.time }}>
        {content}
      </Link>
    );
  if (dest.kind === "dua")
    return (
      <Link className={className} to="/duas" search={{ type: dest.type }}>
        {content}
      </Link>
    );
  return (
    <Link className={className} to="/guide" search={{ section: dest.section }}>
      {content}
    </Link>
  );
}

export function LibraryHub() {
  const [query, setQuery] = useState("");
  const needle = normalizeSearch(query);
  const filtered = groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          !needle ||
          normalizeSearch(
            `${group.title} ${item.title} ${descriptions[item.title] ?? ""}`,
          ).includes(needle),
      ),
    }))
    .filter((group) => group.items.length > 0);
  return (
    <section className="library-hub" aria-labelledby="library-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" /> اكتشف الأقسام
          </p>
          <h2 id="library-title">المكتبة والأدوات</h2>
          <p className="library-intro">
            ابدأ بما تحتاجه اليوم؛ ستجد المصحف والأذكار والمواقيت وأدوات تعينك على عبادتك.
          </p>
        </div>
        <span className="library-heading-icon">
          <Layers3 size={22} />
        </span>
      </div>
      <label className="library-search">
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث عن قسم، مثل القبلة أو الختمة"
          aria-label="البحث في أقسام المكتبة"
        />
      </label>
      <div className="library-groups">
        {filtered.map((group) => (
          <section className={`library-group tone-${group.tone}`} key={group.title}>
            <div className="library-group-heading">
              <span className="group-line" />
              <div>
                <h3>{group.title}</h3>
                <p>{group.description}</p>
              </div>
            </div>
            <div className="library-links">
              {group.items.map((item) => (
                <ItemLink key={item.title} item={item} />
              ))}
            </div>
          </section>
        ))}
      </div>
      {!filtered.length && (
        <p role="status" className="form-note">
          لم نجد قسمًا مطابقًا. جرّب كلمة أخرى أو امسح البحث.
        </p>
      )}
    </section>
  );
}
