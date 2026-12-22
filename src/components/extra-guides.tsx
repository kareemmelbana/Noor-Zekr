import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
export function RamadanGuide() {
  return (
    <section className="guide-panel">
      <h2>رمضان والصيام</h2>
      <p className="panel-description">قراءات وأدوات لتنظيم يوم الصيام.</p>
      <div className="reading-list">
        <article className="reading-entry">
          <h3>آيات الصيام</h3>
          <p>اقرأ آيات الصيام في سورة البقرة من الآية ١٨٣ إلى ١٨٧.</p>
          <Link to="/quran" search={{ surah: 2 }}>
            افتح سورة البقرة ←
          </Link>
        </article>
        <article className="reading-entry">
          <h3>وقت الإمساك والإفطار</h3>
          <p>
            راجع وقت الفجر والمغرب في مدينتك، وتابع تقويم دار الإفتاء والجهات المحلية عند الحاجة.
          </p>
          <Link to="/guide" search={{ section: "prayer" }}>
            مواقيت الصلاة ←
          </Link>
        </article>
        <article className="reading-entry">
          <h3>أدعية وأذكار</h3>
          <p>تصفّح الأدعية القرآنية وأذكار الصباح والمساء.</p>
          <Link to="/duas" search={{ type: "quran" }}>
            الأدعية ←
          </Link>
        </article>
        <article className="reading-entry">
          <h3>المناسبات الهجرية</h3>
          <p>تابع بداية رمضان والمناسبات في التقويم مع مراعاة إعلان الرؤية في مصر.</p>
          <Link to="/guide" search={{ section: "calendar" }}>
            افتح التقويم ←
          </Link>
        </article>
      </div>
    </section>
  );
}

export function ZakatGuide() {
  const [amount, setAmount] = useState("");
  const [gold, setGold] = useState("");
  const money = Number(amount);
  const price = Number(gold);
  const valid =
    amount !== "" &&
    gold !== "" &&
    Number.isFinite(money) &&
    Number.isFinite(price) &&
    money >= 0 &&
    price > 0;
  const format = (value: number) => value.toLocaleString("ar-EG", { maximumFractionDigits: 2 });
  return (
    <section className="guide-panel">
      <h2>حساب زكاة المال</h2>
      <p className="panel-description">
        تقدير حسابي مبني على نصاب ٨٥ جرامًا من الذهب عيار ٢١ ونسبة ٢٫٥٪ وفق مرجع دار الإفتاء المصرية.
      </p>
      <div className="form-grid zakat-form">
        <label>
          صافي المال الخاضع للزكاة بالجنيه
          <input
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="المبلغ"
          />
        </label>
        <label>
          سعر جرام الذهب عيار ٢١ بالجنيه
          <input
            type="number"
            min="0"
            step="any"
            value={gold}
            onChange={(e) => setGold(e.target.value)}
            placeholder="السعر الحالي"
          />
        </label>
      </div>
      {valid && (
        <div className="zakat-result" role="status">
          <p>النصاب التقديري {format(price * 85)} جنيه</p>
          <strong>
            {money >= price * 85
              ? `الزكاة التقديرية ${format(money * 0.025)} جنيه`
              : "المبلغ أقل من النصاب المدخل"}
          </strong>
        </div>
      )}
      <p className="form-note">
        يفترض الحساب تحقق الحول القمري وسائر الشروط. لا يحسب أنواع الأموال المختلفة أو تفاصيل
        الديون. استفتِ دار الإفتاء في الحالات الخاصة. المدخلات تبقى في الصفحة ولا تُحفظ.
      </p>
      <a
        className="text-link"
        href="https://dar-alifta.org/ar/fatwa/details/18349"
        target="_blank"
        rel="noreferrer"
      >
        مرجع دار الإفتاء المصرية ↗
      </a>
    </section>
  );
}

const prayerSteps = [
  ["الاستعداد", "تحقق من دخول الوقت، وتطهّر، واستقبل القبلة، واستحضر نية الصلاة."],
  ["القيام والقراءة", "ابدأ بتكبيرة الإحرام واقرأ الفاتحة في الركعة لمن قدر عليها."],
  ["الركوع والسجود", "اركع ثم ارفع، واسجد سجدتين بينهما جلوس، مع الطمأنينة."],
  ["إتمام الصلاة", "أتم عدد الركعات، واقرأ التشهد في موضعه، واختم بالتسليم."],
];
export function PrayerGuide() {
  return (
    <section className="guide-panel">
      <h2>تعلّم الصلاة</h2>
      <p className="panel-description">
        خطوات تمهيدية للتعلّم. تعلّم التفاصيل العملية مع معلّم موثوق.
      </p>
      <div className="reading-list">
        {prayerSteps.map(([title, text], i) => (
          <article className="reading-entry" key={title}>
            <h3>
              {(i + 1).toLocaleString("ar-EG")} · {title}
            </h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <p className="form-note">عدد ركعات الفرض اليومي</p>
      <div className="prayer-grid">
        {[
          ["الفجر", 2],
          ["الظهر", 4],
          ["العصر", 4],
          ["المغرب", 3],
          ["العشاء", 4],
        ].map(([name, count]) => (
          <div className="prayer-tile" key={name}>
            <span>{name}</span>
            <strong>{Number(count).toLocaleString("ar-EG")}</strong>
          </div>
        ))}
      </div>
      <p className="form-note">
        <a
          className="text-link"
          href="https://sunnah.com/bukhari:631"
          target="_blank"
          rel="noreferrer"
        >
          مرجع تعليم الصلاة ↗
        </a>
      </p>
    </section>
  );
}

const names = [
  "الملك",
  "القدوس",
  "السلام",
  "المؤمن",
  "المهيمن",
  "العزيز",
  "الجبار",
  "المتكبر",
  "الخالق",
  "البارئ",
  "المصور",
  "الحكيم",
  "الرحمن",
  "الرحيم",
  "القدير",
];
export function NamesGuide() {
  return (
    <section className="guide-panel">
      <h2>أسماء الله الحسنى</h2>
      <p className="panel-description">
        أسماء مختارة وردت في القرآن الكريم. اضغط على الاسم لقراءة الآية التي ورد فيها.
      </p>
      <div className="names-grid">
        {names.map((name) => (
          <Link
            key={name}
            to="/quran"
            search={
              name === "القدير"
                ? { surah: 67, ayah: 1 }
                : {
                    surah: 59,
                    ayah: ["الرحمن", "الرحيم"].includes(name)
                      ? 22
                      : ["الخالق", "البارئ", "المصور", "الحكيم"].includes(name)
                        ? 24
                        : 23,
                  }
            }
          >
            {name}
          </Link>
        ))}
      </div>
    </section>
  );
}
