import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, Menu, X, Moon, Sun, House, Sparkles, Clock3, LibraryBig } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { InstallApp } from "@/components/install-app";
import { shouldUseDarkTheme } from "@/lib/theme-preference";

const links = [
  { to: "/", label: "الرئيسية" },
  { to: "/quran", label: "القرآن الكريم" },
  { to: "/adhkar", label: "الأذكار" },
  { to: "/duas", label: "الأدعية" },
  { to: "/guide", label: "دليل العبادات" },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  // The night theme is the default look; a saved "light" choice overrides it.
  const [dark, setDark] = useState(true);
  useEffect(() => {
    try {
      setDark(shouldUseDarkTheme(localStorage.getItem("noor-theme")));
    } catch {
      /* Use the default theme. */
    }
  }, []);
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    try {
      localStorage.setItem("noor-theme", next ? "dark" : "light");
    } catch {
      /* Keep the current session preference. */
    }
  }
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const location = useRouterState({ select: (state) => state.location });
  const libraryActive = pathname === "/" && location.hash.replace(/^#/, "") === "library-title";
  const prayerActive =
    pathname === "/guide" && (!location.search.section || location.search.section === "prayer");
  return (
    <div className="site" dir="rtl" lang="ar" data-theme={dark ? "dark" : "light"}>
      <a className="skip-link" href="#main-content">
        انتقل إلى المحتوى
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link
            to="/"
            className="brand"
            onClick={() => setMenuOpen(false)}
            aria-label="نور وذِكر، الرئيسية"
          >
            <span className="brand-mark">
              <BookOpen size={25} strokeWidth={1.6} />
            </span>
            <span className="brand-copy">
              <strong>نور وذِكر</strong>
              <small>زادك اليومي من الإيمان</small>
            </span>
          </Link>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
          <nav
            id="main-navigation"
            className={`main-nav${menuOpen ? " is-open" : ""}`}
            aria-label="القائمة الرئيسية"
          >
            {links.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={
                  pathname === to &&
                  !(to === "/" && libraryActive) &&
                  !(to === "/guide" && location.search.section === "calendar")
                    ? "nav-active"
                    : ""
                }
                aria-current={
                  pathname === to &&
                  !(to === "/" && libraryActive) &&
                  !(to === "/guide" && location.search.section === "calendar")
                    ? "page"
                    : undefined
                }
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            ))}
            <Link
              to="/guide"
              search={{ section: "calendar" }}
              className={
                pathname === "/guide" && location.search.section === "calendar" ? "nav-active" : ""
              }
              aria-current={
                pathname === "/guide" && location.search.section === "calendar" ? "page" : undefined
              }
              onClick={() => setMenuOpen(false)}
            >
              التقويم الهجري
            </Link>
          </nav>
          <Link
            to="/"
            hash="library-title"
            className={`header-library${menuOpen ? " is-open" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            المكتبة
          </Link>
          <InstallApp />
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={dark ? "تفعيل الوضع النهاري" : "تفعيل الوضع الليلي"}
            title={dark ? "الوضع النهاري" : "الوضع الليلي"}
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>
      <main id="main-content">{children}</main>
      <nav className="mobile-dock" aria-label="التنقل السريع" onClick={() => setMenuOpen(false)}>
        <Link
          to="/"
          className={pathname === "/" && !libraryActive ? "active" : ""}
          aria-current={pathname === "/" && !libraryActive ? "page" : undefined}
        >
          <House size={20} />
          <span>الرئيسية</span>
        </Link>
        <Link
          to="/quran"
          className={pathname === "/quran" ? "active" : ""}
          aria-current={pathname === "/quran" ? "page" : undefined}
        >
          <BookOpen size={20} />
          <span>القرآن</span>
        </Link>
        <Link
          to="/adhkar"
          search={{ time: "morning" }}
          className={pathname === "/adhkar" ? "active" : ""}
          aria-current={pathname === "/adhkar" ? "page" : undefined}
        >
          <Sparkles size={20} />
          <span>الأذكار</span>
        </Link>
        <Link
          to="/guide"
          search={{ section: "prayer" }}
          className={prayerActive ? "active" : ""}
          aria-current={prayerActive ? "page" : undefined}
        >
          <Clock3 size={20} />
          <span>الصلاة</span>
        </Link>
        <Link
          to="/"
          hash="library-title"
          className={libraryActive ? "active" : ""}
          aria-current={libraryActive ? "location" : undefined}
        >
          <LibraryBig size={20} />
          <span>المكتبة</span>
        </Link>
      </nav>
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="brand-mark">
              <BookOpen size={21} />
            </span>
            <strong>نور وذِكر</strong>
          </div>
          <p>صدقة جارية، نسأل الله القبول والنفع.</p>
          <p className="footer-credit">
            <span>صُنع بواسطة</span>
            <bdi>Kareem Elbana</bdi>
            <span aria-hidden="true">·</span>
            <bdi>Mohamed Sakhr</bdi>
          </p>
          <Link to="/">العودة للرئيسية ↑</Link>
        </div>
      </footer>
    </div>
  );
}
