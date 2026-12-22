import { useEffect, useState } from "react";
import {
  BookOpen,
  Check,
  CircleDot,
  ExternalLink,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { CompleteActivity } from "@/components/daily-progress";

const defaults = [
  "سبحان الله وبحمده",
  "لا حول ولا قوة إلا بالله",
  "اللهم صل على سيدنا محمد وعلى آله وصحبه وسلم",
  "قراءة قل هو الله أحد",
  "أستغفر الله العظيم",
];
const storageKey = "noor-tasbih-v1";
type Bead = { text: string; count: number };
type Session = { beads: Bead[]; selected: string };
const virtues: Record<string, { text: string; source: string; label: string }> = {
  [defaults[0]!]: {
    text: "ورد في صحيح البخاري فضل قولها مئة مرة في اليوم.",
    source: "https://sunnah.com/bukhari:6405",
    label: "صحيح البخاري · ٦٤٠٥",
  },
  [defaults[1]!]: {
    text: "وصفها النبي ﷺ بأنها كنز من كنوز الجنة.",
    source: "https://sunnah.com/bukhari:6384",
    label: "صحيح البخاري · ٦٣٨٤",
  },
  [defaults[2]!]: {
    text: "من صلى على النبي ﷺ مرة صلى الله عليه بها عشرًا.",
    source: "https://sunnah.com/muslim:408",
    label: "صحيح مسلم · ٤٠٨",
  },
  [defaults[3]!]: {
    text: "جاء في صحيح مسلم أن سورة الإخلاص تعدل ثلث القرآن.",
    source: "https://sunnah.com/muslim:811a",
    label: "صحيح مسلم · ٨١١أ",
  },
};
const initial = (): Session => ({
  beads: defaults.map((text) => ({ text, count: 0 })),
  selected: defaults[0]!,
});

export function Tasbih() {
  const [session, setSession] = useState<Session>(initial);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as Session | null;
      if (saved && Array.isArray(saved.beads)) {
        const beads = saved.beads.filter(
          (b) =>
            b &&
            typeof b.text === "string" &&
            b.text.length > 0 &&
            b.text.length <= 200 &&
            Number.isSafeInteger(b.count) &&
            b.count >= 0,
        );
        const merged = defaults.map(
          (text) => beads.find((bead) => bead.text === text) ?? { text, count: 0 },
        );
        for (const bead of beads) {
          if (!merged.some((item) => item.text === bead.text)) merged.push(bead);
        }
        const next = {
          beads: merged,
          selected: merged.some((b) => b.text === saved.selected) ? saved.selected : defaults[0]!,
        };
        setSession(next);
        localStorage.setItem(storageKey, JSON.stringify(next));
      }
    } catch {
      /* Keep the default beads when storage is unavailable. */
    }
  }, []);
  function save(next: Session) {
    setSession(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Session remains usable. */
    }
  }
  const current = session.beads.find((b) => b.text === session.selected)!;
  function changeCount(count: number) {
    save({
      ...session,
      beads: session.beads.map((b) => (b.text === session.selected ? { ...b, count } : b)),
    });
  }
  function add(event: React.FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const exists = session.beads.some((b) => b.text === text);
    save({
      beads: exists ? session.beads : [...session.beads, { text, count: 0 }],
      selected: text,
    });
    setDraft("");
    setMessage(exists ? "تم اختيار الذكر الموجود." : "تمت إضافة الذكر.");
  }
  function remove() {
    const beads = session.beads.filter((b) => b.text !== session.selected);
    if (!beads.length) return;
    save({ beads, selected: beads[0]!.text });
    setMessage("تم حذف الذكر من المسبحة.");
  }
  return (
    <section className="guide-panel tasbih-panel">
      <div className="tasbih-intro">
        <span className="tasbih-intro-icon">
          <Sparkles size={22} aria-hidden="true" />
        </span>
        <div>
          <h2>المسبحة الإلكترونية</h2>
          <p className="panel-description">
            مساحة هادئة لذكرك. اختر وردك، وسيبقى عدّاده محفوظًا على جهازك.
          </p>
        </div>
      </div>
      <div className="tasbih-layout">
        <div className="tasbih-counter-card">
          <span className="tasbih-overline">
            <CircleDot size={15} /> وردك الآن
          </span>
          <strong className="tasbih-current-text" dir="rtl">
            {session.selected}
          </strong>
          <button
            className="tasbih-button"
            type="button"
            onClick={() => changeCount(Math.min(current.count + 1, Number.MAX_SAFE_INTEGER))}
            aria-label={`تسبيح، العدد الحالي ${current.count}`}
          >
            <strong>{current.count.toLocaleString("ar-EG")}</strong>
            <span>اضغط للتسبيح</span>
          </button>
          <span className="tasbih-hint">كل ضغطة تُضاف إلى عدّاد هذا الذكر</span>
        </div>
        <div className="tasbih-tools">
          <div className="tasbih-list-heading">
            <div>
              <h3>
                <BookOpen size={18} aria-hidden="true" /> أذكار تختار منها
              </h3>
              <p>اختر ما تحب أن تردده، وأضف أذكارك الخاصة متى شئت.</p>
            </div>
            <span>{session.beads.length.toLocaleString("ar-EG")} أذكار</span>
          </div>
          <div className="tasbih-bead-list" aria-label="الأذكار المتاحة للمسبحة">
            {session.beads.map((bead) => {
              const virtue = virtues[bead.text];
              const selected = bead.text === session.selected;
              return (
                <article className={`tasbih-bead${selected ? " is-selected" : ""}`} key={bead.text}>
                  <button
                    type="button"
                    className="tasbih-bead-choice"
                    aria-pressed={selected}
                    onClick={() => {
                      save({ ...session, selected: bead.text });
                      setMessage("");
                    }}
                  >
                    <span className="tasbih-bead-check" aria-hidden="true">
                      {selected && <Check size={15} />}
                    </span>
                    <span className="tasbih-bead-copy">
                      <strong dir="rtl">{bead.text}</strong>
                      {virtue && <small>{virtue.text}</small>}
                    </span>
                    <span className="tasbih-bead-count">{bead.count.toLocaleString("ar-EG")}</span>
                  </button>
                  {virtue && (
                    <a
                      className="tasbih-bead-source"
                      href={virtue.source}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {virtue.label} <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
          <div className="tasbih-actions">
            <button className="secondary-button" type="button" onClick={() => changeCount(0)}>
              <RotateCcw size={17} /> صفّر العدّاد
            </button>
            <button
              className="secondary-button"
              type="button"
              disabled={session.beads.length <= 1}
              onClick={remove}
            >
              <Trash2 size={17} /> احذف الذكر
            </button>
          </div>
          <form className="custom-dhikr-form" onSubmit={add}>
            <label>
              أضف ذكرًا إلى قائمتك
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={200}
                placeholder="اكتب الذكر هنا"
                required
              />
            </label>
            <button className="secondary-button" type="submit" disabled={!draft.trim()}>
              <Plus size={17} /> إضافة الذكر
            </button>
          </form>
          <p role="status" className="form-note tasbih-message">
            {message}
          </p>
          <div className="reader-completion">
            <CompleteActivity id="tasbih" />
          </div>
        </div>
      </div>
    </section>
  );
}
