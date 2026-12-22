import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  AlignJustify,
  ChevronDown,
  List,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  SlidersHorizontal,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from "lucide-react";
import { quranSurahs, type QuranSurah } from "@/data/quran";
import { toggleBookmark } from "@/lib/daily-progress";

const readers = [
  { id: "ar.alafasy", name: "مشاري العفاسي" },
  { id: "ar.mahermuaiqly", name: "ماهر المعيقلي" },
  { id: "ar.abdulbasitmurattal", name: "عبد الباسط عبد الصمد" },
  { id: "ar.husary", name: "محمود خليل الحصري" },
] as const;
const offsets = quranSurahs.map((_, index) =>
  quranSurahs.slice(0, index).reduce((sum, s) => sum + s.ayahs.length, 0),
);
const settingsKey = "noor-quran-study-v1";

export function QuranStudy({
  surah,
  initialAyah,
  bookmarks,
  verseText,
}: {
  surah: QuranSurah;
  initialAyah?: number | undefined;
  bookmarks: { surah: number; ayah: number }[];
  verseText: (text: string, surah: number, verse: number) => string;
}) {
  const [ayah, setAyah] = useState(
    initialAyah && initialAyah <= surah.ayahs.length ? initialAyah : 1,
  );
  const [reader, setReader] = useState<string>(readers[0].id);
  const [repeat, setRepeat] = useState(1);
  const [fontSize, setFontSize] = useState(30);
  // "verses" gives every ayah its own line; "flow" runs them together like a mushaf page.
  const [layout, setLayout] = useState<"verses" | "flow">("flow");
  const [quiet, setQuiet] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState("");
  const [tafsirAyah, setTafsirAyah] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const readerPicker = useRef<HTMLDetailsElement>(null);
  const repeatPicker = useRef<HTMLDetailsElement>(null);
  const shouldPlay = useRef(false);
  const repetitions = useRef(0);
  const first = useRef(true);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(settingsKey) ?? "null") as {
        reader?: string;
        repeat?: number;
        fontSize?: number;
        layout?: string;
      } | null;
      if (saved) {
        if (readers.some((r) => r.id === saved.reader)) setReader(saved.reader!);
        if ([1, 3, 5, 10].includes(saved.repeat ?? 0)) setRepeat(saved.repeat!);
        if (saved.fontSize && saved.fontSize >= 24 && saved.fontSize <= 64)
          setFontSize(saved.fontSize);
        if (saved.layout === "verses" || saved.layout === "flow") setLayout(saved.layout);
      }
      // A comfortable starting size on phones until the reader picks one.
      if (!saved?.fontSize && window.innerWidth < 700) setFontSize(27);
    } catch {
      /* Defaults remain available. */
    }
  }, []);
  function saveSettings(
    patch: Partial<{
      reader: string;
      repeat: number;
      fontSize: number;
      layout: "verses" | "flow";
    }>,
  ) {
    const next = { reader, repeat, fontSize, layout, ...patch };
    if (patch.layout) setLayout(patch.layout);
    if (patch.reader) setReader(patch.reader);
    if (patch.repeat) setRepeat(patch.repeat);
    if (patch.fontSize) setFontSize(patch.fontSize);
    try {
      localStorage.setItem(settingsKey, JSON.stringify(next));
    } catch {
      /* Keep session settings. */
    }
  }
  const url = `https://cdn.islamic.network/quran/audio/128/${reader}/${(offsets[surah.number - 1] ?? 0) + ayah}.mp3`;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (shouldPlay.current && audio.current) {
      void audio.current.play().catch(() => {
        shouldPlay.current = false;
        setPlaying(false);
        setMessage("تعذّر تشغيل الصوت. تحقق من الاتصال وحاول مجددًا.");
      });
    }
  }, [url]);
  useEffect(() => {
    if (!quiet) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQuiet(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", close);
    };
  }, [quiet]);
  useEffect(() => {
    if (!playing) return;
    document
      .getElementById(`ayah-${ayah}`)
      ?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
  }, [ayah, playing]);
  function select(number: number) {
    repetitions.current = 0;
    setMessage("");
    setAyah(Math.max(1, Math.min(surah.ayahs.length, number)));
  }
  function togglePlay() {
    const element = audio.current;
    if (!element) return;
    if (shouldPlay.current) {
      shouldPlay.current = false;
      element.pause();
      setPlaying(false);
    } else {
      setMessage("");
      shouldPlay.current = true;
      void element
        .play()
        .then(() => setPlaying(true))
        .catch(() => {
          shouldPlay.current = false;
          setPlaying(false);
          setMessage("تعذّر تشغيل الصوت. تحقق من الاتصال وحاول مجددًا.");
        });
    }
  }
  function ended() {
    if (!shouldPlay.current || !audio.current) return;
    repetitions.current++;
    if (repetitions.current < repeat) {
      audio.current.currentTime = 0;
      void audio.current.play().catch(() => {
        shouldPlay.current = false;
        setPlaying(false);
        setMessage("تعذّر إعادة تشغيل الصوت.");
      });
    } else if (ayah < surah.ayahs.length) select(ayah + 1);
    else {
      shouldPlay.current = false;
      setPlaying(false);
      repetitions.current = 0;
    }
  }
  return (
    <div className={`quran-study${quiet ? " quiet-reading" : ""}`}>
      <div className="study-toolbar">
        <strong>{quiet ? surah.name : "أدوات القراءة"}</strong>
        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            if (!quiet && playing) {
              shouldPlay.current = false;
              audio.current?.pause();
              setPlaying(false);
            }
            setQuiet(!quiet);
          }}
        >
          {quiet ? <Minimize2 size={17} /> : <Maximize2 size={17} />}{" "}
          {quiet ? "إنهاء وضع القراءة" : "قراءة هادئة بملء الشاشة"}
        </button>
        <button
          type="button"
          className="mobile-tools-toggle secondary-button"
          aria-expanded={toolsOpen}
          aria-controls="reading-display-tools"
          onClick={() => setToolsOpen(!toolsOpen)}
        >
          <SlidersHorizontal size={16} /> خيارات القراءة
        </button>
        <div
          id="reading-display-tools"
          className={`reading-display-tools${toolsOpen ? " is-open" : ""}`}
        >
          <div className="view-toggle" role="group" aria-label="طريقة عرض الآيات">
            <button
              type="button"
              aria-pressed={layout === "verses"}
              onClick={() => saveSettings({ layout: "verses" })}
            >
              <List size={16} /> آية بآية
            </button>
            <button
              type="button"
              aria-pressed={layout === "flow"}
              onClick={() => saveSettings({ layout: "flow" })}
            >
              <AlignJustify size={16} /> قراءة متصلة
            </button>
          </div>
          <div className="font-controls" aria-label="حجم الخط">
            <button
              type="button"
              aria-label="تصغير الخط"
              disabled={fontSize <= 24}
              onClick={() => saveSettings({ fontSize: Math.max(24, fontSize - 2) })}
            >
              <Minus size={16} />
            </button>
            <span>{fontSize.toLocaleString("ar-EG")}</span>
            <button
              type="button"
              aria-label="تكبير الخط"
              disabled={fontSize >= 64}
              onClick={() => saveSettings({ fontSize: Math.min(64, fontSize + 2) })}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>
      {!quiet && (
        <details
          className="verse-player"
          onToggle={(event) => {
            if (playing && !event.currentTarget.open) event.currentTarget.open = true;
          }}
        >
          <summary className="verse-player-summary">
            <h3>
              <Volume2 size={18} aria-hidden="true" /> استمع إلى الآيات
            </h3>
            <span>اختر القارئ والتكرار</span>
          </summary>
          <div className="verse-player-settings">
            <div className="reader-picker">
              <details ref={readerPicker}>
                <summary>
                  <span>القارئ</span>
                  <span className="reader-picker-value">
                    {readers.find((r) => r.id === reader)?.name}
                    <ChevronDown size={16} aria-hidden="true" />
                  </span>
                </summary>
                <div className="reader-picker-options" role="group" aria-label="اختر القارئ">
                  {readers.map((r) => (
                    <button
                      type="button"
                      key={r.id}
                      aria-pressed={reader === r.id}
                      onClick={() => {
                        saveSettings({ reader: r.id });
                        if (readerPicker.current) {
                          readerPicker.current.open = false;
                          readerPicker.current.querySelector("summary")?.focus();
                        }
                      }}
                    >
                      {r.name}
                    </button>
                  ))}
                </div>
              </details>
            </div>
            <div className="reader-picker repeat-picker">
              <details ref={repeatPicker}>
                <summary>
                  <span>تكرار كل آية</span>
                  <span className="reader-picker-value">
                    {repeat.toLocaleString("ar-EG")} مرة
                    <ChevronDown size={16} aria-hidden="true" />
                  </span>
                </summary>
                <div className="reader-picker-options" role="group" aria-label="عدد مرات التكرار">
                  {[1, 3, 5, 10].map((n) => (
                    <button
                      type="button"
                      key={n}
                      aria-pressed={repeat === n}
                      onClick={() => {
                        repetitions.current = 0;
                        saveSettings({ repeat: n });
                        if (repeatPicker.current) {
                          repeatPicker.current.open = false;
                          repeatPicker.current.querySelector("summary")?.focus();
                        }
                      }}
                    >
                      {n.toLocaleString("ar-EG")} مرة
                    </button>
                  ))}
                </div>
              </details>
            </div>
          </div>
          <div className="verse-player-controls">
            <button
              type="button"
              aria-label="الآية السابقة"
              disabled={ayah <= 1}
              onClick={() => select(ayah - 1)}
            >
              <SkipBack size={19} />
            </button>
            <button
              type="button"
              className="play-control"
              onClick={togglePlay}
              aria-label={playing ? "إيقاف مؤقت" : "تشغيل التلاوة"}
            >
              {playing ? <Pause size={19} /> : <Play size={19} />}
            </button>
            <button
              type="button"
              aria-label="الآية التالية"
              disabled={ayah >= surah.ayahs.length}
              onClick={() => select(ayah + 1)}
            >
              <SkipForward size={19} />
            </button>
            <span>
              الآية {ayah.toLocaleString("ar-EG")} من {surah.ayahs.length.toLocaleString("ar-EG")}
            </span>
          </div>
          <p className="form-note" role="status">
            {message || "تتقدم التلاوة تلقائيًا بعد التكرار. الصوت يحتاج إلى اتصال بالإنترنت."}
          </p>
        </details>
      )}
      <audio
        ref={audio}
        src={url}
        preload="none"
        onEnded={ended}
        onError={() => {
          if (shouldPlay.current) {
            shouldPlay.current = false;
            setPlaying(false);
            setMessage("تعذّر تحميل التلاوة.");
          }
        }}
      />
      <p className="bookmark-hint">للتفسير اضغط على الآية، ولحفظ موضع تعود إليه اضغط رقمها.</p>
      <div
        className={`ayah-flow${layout === "verses" ? " is-verses" : ""}`}
        dir="rtl"
        lang="ar"
        aria-label={`آيات سورة ${surah.name}`}
        style={{ fontSize: `${fontSize}px` }}
      >
        {surah.ayahs.map((verse) => {
          const n = verse.numberInSurah;
          const saved = bookmarks.some((b) => b.surah === surah.number && b.ayah === n);
          // The last word stays glued to the ayah marker so the marker never wraps alone.
          const full = verseText(verse.text, surah.number, n).trim();
          const cut = full.lastIndexOf(" ");
          const head = cut > 0 ? full.slice(0, cut + 1) : "";
          const last = full.slice(cut + 1);
          const label = `تفسير الآية ${n.toLocaleString("ar-EG")}`;
          const open = () => {
            if (shouldPlay.current) {
              shouldPlay.current = false;
              audio.current?.pause();
              setPlaying(false);
            }
            select(n);
            setTafsirAyah(n);
          };
          const onKey = (event: ReactKeyboardEvent) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              open();
            }
          };
          return (
            <span
              className={`ayah-piece${playing && ayah === n ? " is-current-ayah" : ""}`}
              aria-current={playing && ayah === n ? "location" : undefined}
              id={`ayah-${n}`}
              key={n}
            >
              {/* Spans, not buttons: a button is laid out as one box, which breaks line wrapping. */}
              {head && (
                <span
                  role="button"
                  tabIndex={0}
                  className="ayah-text-button"
                  onClick={open}
                  onKeyDown={onKey}
                  aria-label={label}
                >
                  {head}
                </span>
              )}
              <span className="ayah-tail">
                {head ? (
                  <span className="ayah-text-button" onClick={open} aria-hidden="true">
                    {last}
                  </span>
                ) : (
                  <span
                    role="button"
                    tabIndex={0}
                    className="ayah-text-button"
                    onClick={open}
                    onKeyDown={onKey}
                    aria-label={label}
                  >
                    {last}
                  </span>
                )}
                <button
                  type="button"
                  className={`ayah-number${saved ? " is-bookmarked" : ""}`}
                  aria-label={`حفظ أو إلغاء حفظ الآية ${n.toLocaleString("ar-EG")}`}
                  aria-pressed={saved}
                  onClick={() => toggleBookmark(surah.number, n)}
                >
                  {n.toLocaleString("ar-EG")}
                </button>
              </span>
            </span>
          );
        })}
      </div>
      {tafsirAyah !== null && (
        <TafsirDialog
          key={`${surah.number}:${tafsirAyah}`}
          surah={surah}
          ayah={tafsirAyah}
          verseText={verseText}
          onClose={() => setTafsirAyah(null)}
        />
      )}
    </div>
  );
}

function TafsirDialog({
  surah,
  ayah,
  verseText,
  onClose,
}: {
  surah: QuranSurah;
  ayah: number;
  verseText: (text: string, surah: number, verse: number) => string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    const key = `noor-muyassar-${surah.number}-${ayah}`;
    try {
      const cached = localStorage.getItem(key);
      if (cached) {
        setText(cached);
        return;
      }
    } catch {
      /* Continue online. */
    }
    void fetch(`https://api.alquran.cloud/v1/ayah/${surah.number}:${ayah}/ar.muyassar`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Unavailable");
        return response.json() as Promise<{ data?: { text?: string } }>;
      })
      .then((result) => {
        if (!result.data?.text) throw new Error("Missing tafsir");
        setText(result.data.text);
        try {
          localStorage.setItem(key, result.data.text);
        } catch {
          /* Storage may be full. */
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [surah.number, ayah, attempt]);
  return (
    <dialog ref={dialog} className="tafsir-dialog" onClose={onClose} aria-labelledby="tafsir-title">
      <div className="tafsir-heading">
        <h2 id="tafsir-title">التفسير الميسر</h2>
        <button type="button" aria-label="إغلاق التفسير" onClick={() => dialog.current?.close()}>
          <X size={20} />
        </button>
      </div>
      <p className="form-note">
        {surah.name} · الآية {ayah.toLocaleString("ar-EG")}
      </p>
      <p className="tafsir-verse">
        {verseText(surah.ayahs[ayah - 1]?.text ?? "", surah.number, ayah)}
      </p>
      {text ? (
        <p className="tafsir-text">{text}</p>
      ) : failed ? (
        <div role="status">
          <p>تعذّر تحميل التفسير. يحتاج التفسير غير المحفوظ إلى اتصال.</p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            إعادة المحاولة
          </button>
        </div>
      ) : (
        <p role="status">جارٍ تحميل التفسير…</p>
      )}
      <a
        className="text-link"
        href={`https://quran.com/${surah.number}:${ayah}/tafsirs/ar-tafsir-muyassar`}
        target="_blank"
        rel="noreferrer"
      >
        المصدر · التفسير الميسر ↗
      </a>
    </dialog>
  );
}
