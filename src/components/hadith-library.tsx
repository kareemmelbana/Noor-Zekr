import { useEffect, useMemo, useState } from "react";
import { Search, RotateCw, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type FallbackEntry = { title: string; text: string; source: string; url: string };
type Hadith = { collection: "bukhari" | "muslim"; number: number; text: string; chapter: string };
type ApiHadith = {
  hadithnumber?: number;
  arabicnumber?: number;
  text?: string;
  reference?: { book?: number };
};
type ApiResponse = { metadata?: { section?: Record<string, string> }; hadiths?: ApiHadith[] };
const bookNames = { bukhari: "صحيح البخاري", muslim: "صحيح مسلم" } as const;
const PAGE_SIZE = 25;

async function getCollection(collection: Hadith["collection"]): Promise<Hadith[]> {
  const root = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-${collection}`;
  let response: Response | undefined;
  for (const suffix of [".min.json", ".json"]) {
    try {
      response = await fetch(root + suffix, { signal: AbortSignal.timeout(25000) });
      if (response.ok) break;
    } catch {
      response = undefined;
    }
  }
  if (!response?.ok) throw new Error("تعذر الوصول إلى مصدر الأحاديث.");
  const data = (await response.json()) as ApiResponse;
  if (!Array.isArray(data.hadiths)) throw new Error("صيغة بيانات المصدر غير متوقعة.");
  return data.hadiths
    .filter(
      (item) =>
        typeof item.text === "string" && item.text.trim() && Number.isFinite(item.hadithnumber),
    )
    .slice(0, 125)
    .map((item) => ({
      collection,
      number: item.hadithnumber!,
      text: item.text!.trim(),
      chapter: data.metadata?.section?.[String(item.reference?.book ?? "")] ?? "",
    }));
}

export function HadithLibrary({ fallback }: { fallback: FallbackEntry[] }) {
  const [records, setRecords] = useState<Hadith[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const collections = await Promise.all([getCollection("bukhari"), getCollection("muslim")]);
      setRecords(
        [...collections[0], ...collections[1]].sort(
          (a, b) => a.collection.localeCompare(b.collection) || a.number - b.number,
        ),
      );
    } catch {
      setError(
        "تعذر تحميل القائمة الكاملة الآن. تحقق من الاتصال ثم أعد المحاولة؛ ستظل الأحاديث المختارة ومصادرها ظاهرة أدناه.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);
  const visible = useMemo(() => {
    const normalized = query.trim();
    const source = records.length ? records : [];
    return normalized
      ? source.filter(
          (item) =>
            item.text.includes(normalized) ||
            item.chapter.includes(normalized) ||
            String(item.number).includes(normalized),
        )
      : source;
  }, [records, query]);
  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const shown = visible.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <section className="guide-panel">
      <h2>الحديث الشريف</h2>
      <p className="panel-description">
        قائمة من ٢٥٠ حديثًا من صحيح البخاري وصحيح مسلم. لكل حديث رقم مرجعي ورابط إلى مصدره.
      </p>
      <p className="form-note">
        النص العربي من مشروع Hadith API (الإصدار 1)، بترخيص Unlicense. جرى عرض النص كما ورد في
        المصدر دون تحرير.{" "}
        <a href="https://github.com/fawazahmed0/hadith-api" target="_blank" rel="noreferrer">
          المشروع والترخيص ↗
        </a>
      </p>
      <label className="library-search hadith-search">
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(0);
          }}
          placeholder="ابحث في نص الحديث أو الباب أو الرقم"
          aria-label="البحث في الأحاديث"
        />
      </label>
      {loading && (
        <div aria-label="جارٍ تحميل الأحاديث">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="hadith-skeleton" />
          ))}
        </div>
      )}
      {error && (
        <div role="alert" className="hadith-error">
          <p>{error}</p>
          <button type="button" className="secondary-button" onClick={() => void load()}>
            <RotateCw size={17} /> إعادة المحاولة
          </button>
        </div>
      )}
      {!loading && records.length > 0 && (
        <>
          <p className="form-note" role="status">
            عرض {shown.length.toLocaleString("ar-EG")} من {visible.length.toLocaleString("ar-EG")}{" "}
            حديثًا
          </p>
          <div className="reading-list">
            {shown.map((hadith) => {
              const source = bookNames[hadith.collection];
              return (
                <article className="reading-entry" key={`${hadith.collection}-${hadith.number}`}>
                  <h3>
                    {source} · الحديث {hadith.number.toLocaleString("ar-EG")}
                    {hadith.chapter ? ` · ${hadith.chapter}` : ""}
                  </h3>
                  <p lang="ar" dir="rtl">
                    {hadith.text}
                  </p>
                  <a
                    href={`https://sunnah.com/${hadith.collection}:${hadith.number}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {source} · رقم {hadith.number.toLocaleString("ar-EG")}{" "}
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </article>
              );
            })}
          </div>
          {shown.length === 0 && <p className="form-note">لا توجد أحاديث مطابقة لهذا البحث.</p>}
          <div className="hadith-pages">
            <button
              type="button"
              className="secondary-button"
              disabled={page === 0}
              onClick={() => setPage((value) => Math.max(0, value - 1))}
            >
              السابق
            </button>
            <span>
              صفحة {(page + 1).toLocaleString("ar-EG")} من {pages.toLocaleString("ar-EG")}
            </span>
            <button
              type="button"
              className="secondary-button"
              disabled={page + 1 >= pages}
              onClick={() => setPage((value) => Math.min(pages - 1, value + 1))}
            >
              التالي
            </button>
          </div>
        </>
      )}
      {!loading && records.length === 0 && (
        <div className="reading-list">
          {fallback.map((entry) => (
            <article className="reading-entry" key={entry.title}>
              <h3>{entry.title}</h3>
              <p>{entry.text}</p>
              <a href={entry.url} target="_blank" rel="noreferrer">
                {entry.source} ↗
              </a>
            </article>
          ))}
        </div>
      )}
      <p className="form-note">
        التصنيف هنا مبني على ورود الأحاديث في الصحيحين؛ تبقى مراجعة النصوص والأرقام في الطبعات
        المعتمدة مهمة عند الاستشهاد العلمي.
      </p>
    </section>
  );
}
