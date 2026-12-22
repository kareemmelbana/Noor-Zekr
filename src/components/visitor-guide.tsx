import { Link } from "@tanstack/react-router";
import { BookOpen, ChevronDown, Clock3, Compass, LibraryBig, Sparkles } from "lucide-react";

export function VisitorGuide() {
  return (
    <details className="visitor-guide">
      <summary>
        <span className="visitor-guide-icon">
          <Compass size={21} />
        </span>
        <span>
          <strong>خطوة صغيرة تكفي للبداية</strong>
          <small>اختر بابًا من أبواب يومك، وارجع متى شئت لتكمل.</small>
        </span>
        <ChevronDown className="visitor-chevron" size={19} />
      </summary>
      <div className="visitor-guide-body">
        <p>اختر ما تحتاجه الآن. يمكنك الرجوع إلى المكتبة في أي وقت للبحث عن بقية الأدوات.</p>
        <div className="visitor-links">
          <Link to="/quran">
            <BookOpen size={19} />
            <span>
              <strong>ابدأ ورد القرآن</strong>
              <small>تابع قراءتك، واستمع، واحفظ موضعًا للعودة إليه.</small>
            </span>
          </Link>
          <Link to="/adhkar" search={{ time: "morning" }}>
            <Sparkles size={19} />
            <span>
              <strong>اذكر الله في يومك</strong>
              <small>افتح أذكار الصباح أو المساء وسجّل ما أتممت.</small>
            </span>
          </Link>
          <Link to="/guide" search={{ section: "prayer" }}>
            <Clock3 size={19} />
            <span>
              <strong>اعرف وقت الصلاة</strong>
              <small>حدد مدينتك لتظهر المواقيت المناسبة لمكانك.</small>
            </span>
          </Link>
        </div>
        <p>
          في لوحة اليوم، سجّل الأعمال التي أتممتها. يظهر عدد الأيام المتتالية التي سجلت فيها نشاطًا،
          ويُحفظ تقدمك في هذا المتصفح.
        </p>
        <Link className="text-link" to="/" hash="library-title">
          تصفّح جميع الأقسام ←
        </Link>
      </div>
    </details>
  );
}

export function SectionBreadcrumb({ title }: { title: string }) {
  return (
    <nav className="section-breadcrumb" aria-label="مسار القسم">
      <Link to="/" hash="library-title">
        <LibraryBig size={16} /> المكتبة والأدوات
      </Link>
      <span aria-hidden="true">←</span>
      <span aria-current="page">{title}</span>
    </nav>
  );
}
