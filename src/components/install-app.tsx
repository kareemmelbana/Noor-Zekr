import { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [offline, setOffline] = useState<"preparing" | "ready" | "unavailable">("preparing");
  const [installed, setInstalled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
      dialog.current?.close();
    };
    setInstalled(
      window.matchMedia("(display-mode: standalone)").matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone),
    );
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      void (async () => {
        try {
          const response = await fetch("/offline-assets.json", { cache: "no-store" });
          if (!response.ok) throw new Error("Offline manifest unavailable");
          const { version } = (await response.json()) as { version: string };
          const registration = await navigator.serviceWorker.register(
            `/sw.js?v=${encodeURIComponent(version)}`,
          );
          if (registration.active) setOffline("ready");
          const worker = registration.installing;
          if (worker) {
            const check = () => {
              if (worker.state === "activated") setOffline("ready");
              if (worker.state === "redundant")
                setOffline(registration.active ? "ready" : "unavailable");
            };
            worker.addEventListener("statechange", check);
            check();
          }
          if (registration.waiting) setOffline("ready");
        } catch {
          const existing = await navigator.serviceWorker.getRegistration().catch(() => undefined);
          setOffline(existing?.active ? "ready" : "unavailable");
        }
      })();
    } else setOffline("unavailable");
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  async function install() {
    if (!prompt) return;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === "accepted") dialog.current?.close();
    setPrompt(null);
  }
  return (
    <>
      {!installed && (
        <button
          type="button"
          className="install-trigger"
          onClick={() => dialog.current?.showModal()}
          aria-label="تثبيت التطبيق"
        >
          <Download size={19} />
          <span>تثبيت التطبيق</span>
        </button>
      )}
      <dialog ref={dialog} className="install-dialog" aria-labelledby="install-title">
        <div className="install-dialog-heading">
          <h2 id="install-title">تثبيت نور وذِكر</h2>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => dialog.current?.close()}
            aria-label="إغلاق"
          >
            <X size={20} />
          </button>
        </div>
        <p>ثبّت التطبيق على جهازك للوصول للقرآن والأذكار والأدوات الأساسية حتى بدون إنترنت.</p>
        <p role="status" className="form-note">
          {offline === "ready"
            ? "المحتوى الأساسي جاهز للاستخدام دون اتصال."
            : offline === "preparing"
              ? "جارٍ تجهيز المحتوى للاستخدام دون اتصال…"
              : "التجهيز دون اتصال متاح في النسخة المنشورة عبر HTTPS أو localhost."}
        </p>
        {prompt ? (
          <button type="button" className="secondary-button" onClick={() => void install()}>
            <Download size={18} /> تثبيت الآن
          </button>
        ) : (
          <div className="install-instructions">
            <p>
              على iPhone و iPad افتح الموقع في Safari، ثم اختر مشاركة ← إضافة إلى الشاشة الرئيسية.
            </p>
            <p>
              على Android أو الكمبيوتر افتح قائمة المتصفح واختر تثبيت التطبيق أو إضافة إلى الشاشة
              الرئيسية إن ظهر الخيار.
            </p>
          </div>
        )}
        <small>التلاوات الصوتية والروابط الخارجية تحتاج إلى الإنترنت.</small>
      </dialog>
    </>
  );
}
