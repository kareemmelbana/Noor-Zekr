import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Clock3,
  Compass,
  CircleDot,
  ScrollText,
  Landmark,
  LibraryBig,
  LocateFixed,
} from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import {
  cities,
  formatPrayerTime,
  prayerTimes,
  qiblaBearing,
  todayInZone,
  type City,
  type PrayerMethod,
} from "@/lib/prayer-times";
import { preferredCity, usePrayerPreferences } from "@/lib/prayer-preferences";
import { Tasbih } from "@/components/tasbih";
import { OccasionsLibrary } from "@/components/occasions-library";
import { KhatmaGuide } from "@/components/khatma-guide";
import { SectionBreadcrumb } from "@/components/visitor-guide";
import { RamadanGuide, ZakatGuide, PrayerGuide, NamesGuide } from "@/components/extra-guides";
import { CalendarGuide } from "@/components/hijri-calendar";
import { HadithLibrary } from "@/components/hadith-library";
import { CalendarDays, Moon, Coins, BookOpen, Sparkles, HandHeart } from "lucide-react";

const sectionSchema = z
  .enum([
    "prayer",
    "qibla",
    "tasbih",
    "hadith",
    "seerah",
    "fiqh",
    "calendar",
    "ramadan",
    "zakat",
    "salah",
    "names",
    "occasions",
    "khatma",
  ])
  .catch("prayer");
type Section = z.infer<typeof sectionSchema>;

export const Route = createFileRoute("/guide")({
  validateSearch: z.object({ section: sectionSchema }),
  head: () => ({
    meta: [
      { title: "دليل العبادات | نور وذِكر" },
      { name: "description", content: "مواقيت الصلاة والقبلة والمسبحة والحديث والسيرة والفقه." },
    ],
  }),
  component: GuidePage,
});

const sections = [
  { key: "prayer", label: "مواقيت الصلاة", icon: Clock3 },
  { key: "qibla", label: "القبلة", icon: Compass },
  { key: "tasbih", label: "المسبحة", icon: CircleDot },
  { key: "hadith", label: "الحديث", icon: ScrollText },
  { key: "seerah", label: "السيرة", icon: Landmark },
  { key: "fiqh", label: "الفقه", icon: LibraryBig },
  { key: "calendar", label: "التقويم الهجري", icon: CalendarDays },
  { key: "ramadan", label: "رمضان والصيام", icon: Moon },
  { key: "zakat", label: "الزكاة", icon: Coins },
  { key: "salah", label: "تعلم الصلاة", icon: BookOpen },
  { key: "names", label: "أسماء الله الحسنى", icon: Sparkles },
  { key: "occasions", label: "أذكار المناسبات", icon: HandHeart },
  { key: "khatma", label: "خطة الختمة", icon: BookOpen },
] as const;

const sectionHelp: Record<Section, string> = {
  prayer: "اختر مدينتك لعرض المواقيت، ثم اضبط طريقة الحساب كما يناسبك.",
  qibla: "حدّد موقعك أو اختر مدينة لمعرفة اتجاه القبلة.",
  tasbih: "اختر ذكرًا وابدأ العدّ بهدوء، أو أضف ذكرًا تتابعه بنفسك.",
  hadith: "تصفّح الأحاديث مع رقم كل رواية ورابط مصدرها.",
  seerah: "تعرّف على محطات من السيرة وافتح الآيات المرتبطة بها.",
  fiqh: "مدخل مختصر للطهارة والصلاة والصيام، مع إحالات للمراجعة.",
  calendar: "تنقّل بين الشهور وتابع التواريخ والمناسبات الهجرية.",
  ramadan: "آيات الصيام وروابط تساعدك على متابعة الشهر.",
  zakat: "أدخل المبلغ وسعر الذهب لتحصل على تقدير حسابي للزكاة.",
  salah: "راجع خطوات الصلاة وعدد ركعات الفروض.",
  names: "اختر اسمًا لفتح الآية المرتبطة به.",
  occasions: "ابحث عن ذكر يناسب الموقف أو تصفّح المناسبات.",
  khatma: "قسّم قراءتك على الأجزاء وسجّل ما أتممت منها.",
};

function GuidePage() {
  const { section } = Route.useSearch();
  const { preferences, update } = usePrayerPreferences();
  const [locationMessage, setLocationMessage] = useState("");
  const [locating, setLocating] = useState(false);
  const cityIndex = preferences.customCity ? -1 : preferences.cityIndex;
  const city = preferredCity(preferences);
  const [cityQuery, setCityQuery] = useState("");
  const [date, setDate] = useState("");
  const { method, hanafi, clock } = preferences;

  useEffect(() => {
    setDate(todayInZone(city.timeZone));
  }, [city.timeZone]);

  function locate() {
    if (!navigator.geolocation) {
      setLocationMessage("تحديد الموقع غير متاح في هذا المتصفح.");
      return;
    }
    setLocating(true);
    setLocationMessage("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const locatedCity = {
          name: "موقعي الحالي",
          latitude: coords.latitude,
          longitude: coords.longitude,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        };
        update({ customCity: locatedCity });
        setLocating(false);
        setLocationMessage("تم تحديد الموقع على جهازك.");
      },
      () => {
        setLocating(false);
        setLocationMessage("تعذّر تحديد الموقع. اختر مدينة من القائمة.");
      },
      { timeout: 12000, maximumAge: 300000 },
    );
  }

  const locationControls = (
    <div className="location-controls">
      <label>
        ابحث عن المدينة
        <input
          type="search"
          list="prayer-city-options"
          value={cityQuery || city.name}
          onChange={(event) => {
            const value = event.target.value;
            setCityQuery(value);
            const index = cities.findIndex((item) => item.name === value);
            if (index >= 0) {
              update({ cityIndex: index });
              setCityQuery("");
              setLocationMessage("");
            }
          }}
        />
        <datalist id="prayer-city-options">
          {cities.map((item) => (
            <option key={item.name} value={item.name} />
          ))}
        </datalist>
      </label>
      <button type="button" className="secondary-button" onClick={locate} disabled={locating}>
        <LocateFixed size={18} />
        {locating ? "جارٍ تحديد الموقع" : "حدد موقعي"}
      </button>
      {locationMessage && (
        <p role="status" className="form-note">
          {locationMessage}
        </p>
      )}
    </div>
  );

  return (
    <div className="page-wrap content-page guide-page">
      <SectionBreadcrumb title="دليل العبادات" />
      <section className="page-intro">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" /> زادٌ للعبادة
          </p>
          <h1>دليل العبادات</h1>
          <p>من الصلاة والقبلة إلى الذكر والتقويم؛ افتح الأداة التي تخدم خطوتك التالية.</p>
        </div>
        <div className="intro-symbol">
          <LibraryBig size={28} />
        </div>
      </section>
      <nav className="guide-tabs" aria-label="أقسام دليل العبادات">
        {sections.map(({ key, label, icon: Icon }) => (
          <Link
            key={key}
            to="/guide"
            search={{ section: key }}
            className={section === key ? "is-active" : ""}
            aria-current={section === key ? "page" : undefined}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>
      <p className="guide-context">
        <strong>{sections.find((item) => item.key === section)?.label}</strong> ·{" "}
        {sectionHelp[section]}
      </p>
      {section === "prayer" && (
        <section className="guide-panel">
          <h2>مواقيت الصلاة</h2>
          <p className="panel-description">
            مواقيت تقريبية محسوبة محليًا وفق المدينة وطريقة الحساب المختارة.
          </p>
          {locationControls}
          <div className="form-grid">
            <label>
              نظام عرض الوقت
              <select
                value={clock}
                onChange={(e) => update({ clock: e.target.value as "12" | "24" })}
              >
                <option value="24">٢٤ ساعة</option>
                <option value="12">١٢ ساعة</option>
              </select>
            </label>
            <label>
              التاريخ
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label>
              طريقة الحساب
              <select
                value={method}
                onChange={(e) => update({ method: e.target.value as PrayerMethod })}
              >
                <option value="egypt">الهيئة المصرية</option>
                <option value="mwl">رابطة العالم الإسلامي</option>
              </select>
            </label>
            <label>
              حساب العصر
              <select
                value={hanafi ? "hanafi" : "standard"}
                onChange={(e) => update({ hanafi: e.target.value === "hanafi" })}
              >
                <option value="standard">الجمهور</option>
                <option value="hanafi">الحنفي</option>
              </select>
            </label>
          </div>
          {date && (
            <div className="prayer-grid">
              {prayerTimes(date, city, method, hanafi).map(({ name, time }) => (
                <div className="prayer-tile" key={name}>
                  <span>{name}</span>
                  <strong dir="ltr">{formatPrayerTime(time, clock)}</strong>
                </div>
              ))}
            </div>
          )}
          <p className="form-note">
            الطريقة الحالية:{" "}
            {method === "egypt"
              ? "الهيئة المصرية للمساحة (زاوية الفجر ١٩٫٥° والعشاء ١٧٫٥°)"
              : "رابطة العالم الإسلامي (زاوية الفجر ١٨° والعشاء ١٧°)"}
            . يُحسب العصر وفق {hanafi ? "المذهب الحنفي" : "معيار الجمهور"}.
          </p>
          <p className="form-note">
            التوقيت المحلي للمدينة المختارة بنظام ٢٤ ساعة. قد تختلف النتائج عن التقاويم الرسمية، وقد
            لا تتوفر بعض الأوقات في خطوط العرض العالية. يُرجى الرجوع إلى التقويم المحلي.
          </p>
          <a
            className="text-link"
            href="https://www.esa.gov.eg/praytimes.aspx"
            target="_blank"
            rel="noreferrer"
          >
            مراجعة مواقيت هيئة المساحة المصرية ↗
          </a>
        </section>
      )}
      {section === "qibla" && (
        <section className="guide-panel">
          <h2>اتجاه القبلة</h2>
          <p className="panel-description">زاوية الاتجاه نحو الكعبة محسوبة من الشمال الجغرافي.</p>
          {locationControls}
          <div className="qibla-result">
            <div className="compass-dial" aria-hidden="true">
              <span className="north">ش</span>
              <span className="east">ق</span>
              <span className="south">ج</span>
              <span className="west">غ</span>
              <div
                className="compass-needle"
                style={{ transform: `rotate(${qiblaBearing(city)}deg)` }}
              />
            </div>
            <div>
              <strong>{Math.round(qiblaBearing(city))}°</strong>
              <p>من الشمال باتجاه عقارب الساعة</p>
              <small>وجّه بوصلة خارجية إلى الشمال الجغرافي أولًا.</small>
            </div>
          </div>
        </section>
      )}
      {section === "tasbih" && <Tasbih />}
      {section === "calendar" && <CalendarGuide />}
      {section === "ramadan" && <RamadanGuide />}
      {section === "zakat" && <ZakatGuide />}
      {section === "salah" && <PrayerGuide />}
      {section === "names" && <NamesGuide />}
      {section === "occasions" && <OccasionsLibrary />}
      {section === "khatma" && <KhatmaGuide />}
      {section === "hadith" && <HadithLibrary fallback={hadiths} />}
      {section === "seerah" && (
        <ReadingList
          title="السيرة النبوية"
          intro="محطات تمهيدية من حياة النبي ﷺ."
          entries={seerah}
        />
      )}
      {section === "fiqh" && (
        <ReadingList
          title="الفقه الميسّر"
          intro="مدخل إلى موضوعات العبادة. تختلف بعض التفاصيل بين المذاهب، فاسأل أهل العلم عن حالتك."
          entries={fiqh}
        />
      )}
    </div>
  );
}

type Entry = { title: string; text: string; source: string; url: string };
function ReadingList({
  title,
  intro,
  entries,
}: {
  title: string;
  intro: string;
  entries: Entry[];
}) {
  return (
    <section className="guide-panel">
      <h2>{title}</h2>
      <p className="panel-description">{intro}</p>
      <div className="reading-list">
        {entries.map((entry) => (
          <article className="reading-entry" key={entry.title}>
            <h3>{entry.title}</h3>
            <p>{entry.text}</p>
            <a href={entry.url} target="_blank" rel="noreferrer">
              {entry.source} ↗
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

const hadiths: Entry[] = [
  {
    title: "النية",
    text: "قال رسول الله ﷺ «إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى».",
    source: "صحيح البخاري · ١",
    url: "https://sunnah.com/bukhari:1",
  },
  {
    title: "محبة الخير",
    text: "قال رسول الله ﷺ «لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه».",
    source: "صحيح البخاري · ١٣",
    url: "https://sunnah.com/bukhari:13",
  },
  {
    title: "المداومة",
    text: "قال رسول الله ﷺ «أحب الأعمال إلى الله أدومها وإن قل».",
    source: "صحيح البخاري · ٦٤٦٥",
    url: "https://sunnah.com/bukhari:6465",
  },
];
const seerah: Entry[] = [
  {
    title: "بدء الوحي",
    text: "بدأ نزول القرآن على النبي ﷺ في غار حراء، وكانت أول الآيات «اقرأ باسم ربك الذي خلق».",
    source: "سورة العلق · ١",
    url: "https://quran.com/96/1",
  },
  {
    title: "الهجرة",
    text: "هاجر النبي ﷺ من مكة إلى المدينة، ورافقه أبو بكر رضي الله عنه. يذكر القرآن صحبته في الغار.",
    source: "سورة التوبة · ٤٠",
    url: "https://quran.com/9/40",
  },
  {
    title: "فتح مكة",
    text: "عاد النبي ﷺ إلى مكة في السنة الثامنة للهجرة. ويرتبط ذكر الفتح والنصر بسورة النصر.",
    source: "سورة النصر",
    url: "https://quran.com/110",
  },
];
const fiqh: Entry[] = [
  {
    title: "الوضوء",
    text: "من فرائض الوضوء المذكورة في القرآن غسل الوجه واليدين إلى المرافق، ومسح الرأس وغسل الرجلين إلى الكعبين. للتفاصيل والاختلافات الفقهية راجع أهل العلم.",
    source: "سورة المائدة · ٦",
    url: "https://quran.com/5/6",
  },
  {
    title: "الصلاة",
    text: "الصلاة فريضة مرتبطة بأوقاتها. احرص على معرفة وقت الصلاة وشروطها، ومنها الطهارة واستقبال القبلة.",
    source: "سورة النساء · ١٠٣",
    url: "https://quran.com/4/103",
  },
  {
    title: "الصيام",
    text: "فرض صيام رمضان، وذكر القرآن رخصة المريض والمسافر في قضاء أيام أخرى. اسأل أهل العلم عن أحكام الحالات الخاصة.",
    source: "سورة البقرة · ١٨٣–١٨٥",
    url: "https://quran.com/2/183-185",
  },
];
