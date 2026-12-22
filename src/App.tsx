import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  BarChart3,
  Bell,
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  CircleDot,
  Clipboard,
  Clock3,
  Copy,
  Download,
  Heart,
  Home,
  Info,
  Minus,
  Moon,
  Play,
  Plus,
  RotateCcw,
  Search,
  Settings as SettingsIcon,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Undo2,
  Vibrate,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { adhkar, categories, getCategoryCount, tasbeehPresets } from './data/adhkar'
import { usePersistentState } from './hooks/usePersistentState'
import type { AdhkarCategory, DailyState, Dhikr, HistoryDay, Tab, TasbeehSession } from './types'

const todayKey = () => new Date().toISOString().slice(0, 10)
const formatGregorian = (date = new Date()) => new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date)
const formatHijri = (date = new Date()) => new Intl.DateTimeFormat('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
const dateLabel = () => `${formatGregorian()} · ${formatHijri()}`
const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'صباح الخير'
  if (hour < 18) return 'نهارك طيب'
  return 'مساء الخير'
}

const defaultDaily = (): DailyState => ({ date: todayKey(), counts: {}, tasbeeh: 0 })
const defaultSessions: TasbeehSession[] = []
const defaultHistory: HistoryDay[] = []
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [theme, setTheme] = usePersistentState<'light' | 'dark'>('hisn-theme', 'light')
  const [fontScale, setFontScale] = usePersistentState<'normal' | 'large'>('hisn-font-scale', 'normal')
  const [settings, setSettings] = usePersistentState('hisn-settings', { sound: true, vibration: true, morningReminder: false, eveningReminder: false, sleepReminder: false })
  const [daily, setDaily] = usePersistentState<DailyState>('hisn-daily', defaultDaily())
  const [history, setHistory] = usePersistentState<HistoryDay[]>('hisn-history', defaultHistory)
  const [favorites, setFavorites] = usePersistentState<string[]>('hisn-favorites', [])
  const [sessions, setSessions] = usePersistentState<TasbeehSession[]>('hisn-sessions', defaultSessions)
  const [tasbeehText, setTasbeehText] = usePersistentState('hisn-tasbeeh-text', tasbeehPresets[0])
  const [tasbeehTarget, setTasbeehTarget] = usePersistentState('hisn-tasbeeh-target', 33)
  const [tasbeehCount, setTasbeehCount] = usePersistentState('hisn-tasbeeh-count', 0)
  const [tasbeehShape, setTasbeehShape] = usePersistentState<'circle' | 'digital'>('hisn-tasbeeh-shape', 'circle')
  const [activeCategory, setActiveCategory] = useState<AdhkarCategory | 'الكل'>('الكل')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDhikr, setSelectedDhikr] = useState<Dhikr | null>(null)
  const [customDhikr, setCustomDhikr] = useState('')
  const [toast, setToast] = useState('')
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)
  const [dailyIndex, setDailyIndex] = usePersistentState('hisn-daily-index', 0)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.fontScale = fontScale
  }, [theme, fontScale])

  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
  }, [])

  useEffect(() => {
    if (daily.date !== todayKey()) setDaily(defaultDaily())
  }, [daily.date, setDaily])

  useEffect(() => {
    const completed = adhkar.filter((item) => (daily.counts[item.id] ?? 0) >= (item.repeat ?? 1)).length
    setHistory((previous) => {
      const next = previous.filter((item) => item.date !== daily.date)
      return [...next, { date: daily.date, adhkarCompleted: completed, tasbeeh: daily.tasbeeh }].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14)
    })
  }, [daily, setHistory])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const featured = adhkar.filter((item) => item.featured)
  const featuredDhikr = featured[dailyIndex % featured.length]
  const completedCount = adhkar.filter((item) => (daily.counts[item.id] ?? 0) >= (item.repeat ?? 1)).length
  const progressPercent = Math.round((completedCount / adhkar.length) * 100)
  const tasbeehProgress = Math.min(100, Math.round((tasbeehCount / tasbeehTarget) * 100))

  const playClick = () => {
    if (!settings.sound) return
    try {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioContextClass) return
      const context = new AudioContextClass()
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = 540
      gain.gain.setValueAtTime(0.035, context.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.08)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start()
      oscillator.stop(context.currentTime + 0.08)
    } catch {
      // Audio is an enhancement; the tap still works when it is unavailable.
    }
  }

  const tapFeedback = () => {
    if (settings.vibration && navigator.vibrate) navigator.vibrate(12)
    playClick()
  }

  const showToast = (message: string) => setToast(message)

  const installApp = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    setInstallPrompt(null)
  }

  const incrementDhikr = (item: Dhikr) => {
    const current = daily.counts[item.id] ?? 0
    const goal = item.repeat ?? 1
    if (current >= goal) {
      showToast('اكتمل هذا الذكر اليوم، تقبّل الله طاعتك')
      return
    }
    tapFeedback()
    const next = current + 1
    setDaily((previous) => ({ ...previous, counts: { ...previous.counts, [item.id]: next }, lastActivity: { kind: 'dhikr', id: item.id, title: item.title } }))
    if (next === goal) showToast('أحسنت، اكتمل الذكر')
  }

  const toggleFavorite = (id: string) => {
    setFavorites((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id])
  }

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      showToast('تم نسخ الذكر')
    } catch {
      showToast('يمكنك تحديد النص ونسخه يدويًا')
    }
  }

  const shareText = async (item: Dhikr) => {
    const text = `${item.text}\n\n${item.source}`
    if (navigator.share) {
      try {
        await navigator.share({ title: item.title, text })
        return
      } catch {
        return
      }
    }
    await copyText(text)
    showToast('تم نسخ الذكر للمشاركة')
  }

  const incrementTasbeeh = () => {
    if (tasbeehCount >= tasbeehTarget) {
      showToast('اكتمل الهدف، ابدأ جلسة جديدة عند رغبتك')
      return
    }
    tapFeedback()
    const next = tasbeehCount + 1
    setTasbeehCount(next)
    setDaily((previous) => ({ ...previous, tasbeeh: previous.tasbeeh + 1, lastActivity: { kind: 'tasbeeh', title: tasbeehText } }))
    if (next === tasbeehTarget) {
      const session: TasbeehSession = { id: `${Date.now()}`, text: tasbeehText, count: next, target: tasbeehTarget, date: new Date().toISOString() }
      setSessions((previous) => [session, ...previous].slice(0, 20))
      showToast('اكتمل العدد، بارك الله في ذكرك')
    }
  }

  const undoTasbeeh = () => {
    if (!tasbeehCount) return
    setTasbeehCount((count) => count - 1)
    setDaily((previous) => ({ ...previous, tasbeeh: Math.max(0, previous.tasbeeh - 1) }))
    showToast('تم التراجع خطوة')
  }

  const resetTasbeeh = () => {
    if (!tasbeehCount) return
    if (window.confirm('هل تريد تصفير عداد هذه الجلسة؟')) {
      setTasbeehCount(0)
      showToast('بدأت جلسة جديدة')
    }
  }

  const selectTasbeeh = (text: string) => {
    setTasbeehText(text)
    setTasbeehCount(0)
  }

  const filteredAdhkar = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase()
    return adhkar.filter((item) => {
      const categoryMatch = activeCategory === 'الكل' || item.category === activeCategory
      const queryMatch = !normalized || `${item.title} ${item.text} ${item.source}`.toLowerCase().includes(normalized)
      return categoryMatch && queryMatch
    })
  }, [activeCategory, searchTerm])

  const goTo = (next: Tab) => {
    setTab(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <div className="brand-lockup" onClick={() => goTo('home')} role="button" tabIndex={0} onKeyDown={(event) => event.key === 'Enter' && goTo('home')}>
          <span className="brand-mark">ح</span>
          <span className="brand-copy"><strong>حصن المسلم</strong><small>HISN AL-MUSLIM</small></span>
        </div>
        <div className="topbar-actions">
          <span className="date-pill"><Clock3 size={15} /> {new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short' }).format(new Date())}</span>
          {installPrompt && <button className="install-button" onClick={installApp}><Download size={15} /> <span>ثبّت التطبيق</span></button>}
          <button className="icon-button subtle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="تبديل الوضع">
            {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
          </button>
        </div>
      </header>

      <main className="main-content">
        {tab === 'home' && <HomeView greeting={getGreeting()} date={dateLabel()} progressPercent={progressPercent} completedCount={completedCount} featuredDhikr={featuredDhikr} daily={daily} dailyIndex={dailyIndex} setDailyIndex={() => setDailyIndex((index) => index + 1)} onGoTo={goTo} onIncrement={incrementDhikr} onSelect={setSelectedDhikr} />}
        {tab === 'adhkar' && <AdhkarView searchTerm={searchTerm} setSearchTerm={setSearchTerm} activeCategory={activeCategory} setActiveCategory={setActiveCategory} filteredAdhkar={filteredAdhkar} favorites={favorites} daily={daily} onToggleFavorite={toggleFavorite} onSelect={setSelectedDhikr} onIncrement={incrementDhikr} />}
        {tab === 'tasbeeh' && <TasbeehView text={tasbeehText} count={tasbeehCount} target={tasbeehTarget} shape={tasbeehShape} sessions={sessions} customDhikr={customDhikr} setCustomDhikr={setCustomDhikr} setTarget={setTasbeehTarget} setShape={setTasbeehShape} onSelect={selectTasbeeh} onIncrement={incrementTasbeeh} onUndo={undoTasbeeh} onReset={resetTasbeeh} onAddCustom={() => { if (customDhikr.trim()) { selectTasbeeh(customDhikr.trim()); setCustomDhikr(''); showToast('تمت إضافة الذكر إلى الجلسة') } }} />}
        {tab === 'progress' && <ProgressView completedCount={completedCount} progressPercent={progressPercent} daily={daily} history={history} onGoTo={goTo} />}
        {tab === 'settings' && <SettingsView theme={theme} setTheme={setTheme} fontScale={fontScale} setFontScale={setFontScale} settings={settings} setSettings={setSettings} shape={tasbeehShape} setShape={setTasbeehShape} />}
      </main>

      <nav className="bottom-nav" aria-label="التنقل الرئيسي">
        <NavItem active={tab === 'home'} icon={<Home size={20} />} label="الرئيسية" onClick={() => goTo('home')} />
        <NavItem active={tab === 'adhkar'} icon={<BookOpen size={20} />} label="الأذكار" onClick={() => goTo('adhkar')} />
        <NavItem active={tab === 'tasbeeh'} icon={<CircleDot size={20} />} label="السبحة" onClick={() => goTo('tasbeeh')} accent />
        <NavItem active={tab === 'progress'} icon={<BarChart3 size={20} />} label="إنجازاتي" onClick={() => goTo('progress')} />
        <NavItem active={tab === 'settings'} icon={<SettingsIcon size={20} />} label="الإعدادات" onClick={() => goTo('settings')} />
      </nav>

      {selectedDhikr && <DhikrDetail item={selectedDhikr} count={daily.counts[selectedDhikr.id] ?? 0} favorite={favorites.includes(selectedDhikr.id)} onClose={() => setSelectedDhikr(null)} onIncrement={() => incrementDhikr(selectedDhikr)} onToggleFavorite={() => toggleFavorite(selectedDhikr.id)} onCopy={() => copyText(selectedDhikr.text)} onShare={() => shareText(selectedDhikr)} />}
      {toast && <div className="toast" role="status"><Check size={17} /> {toast}</div>}
    </div>
  )
}

type HomeProps = {
  greeting: string
  date: string
  progressPercent: number
  completedCount: number
  featuredDhikr: Dhikr
  daily: DailyState
  dailyIndex: number
  setDailyIndex: () => void
  onGoTo: (tab: Tab) => void
  onIncrement: (item: Dhikr) => void
  onSelect: (item: Dhikr) => void
}

function HomeView({ greeting, date, progressPercent, completedCount, featuredDhikr, daily, setDailyIndex, onGoTo, onIncrement, onSelect }: HomeProps) {
  const lastItem = daily.lastActivity?.id ? adhkar.find((item) => item.id === daily.lastActivity?.id) : null
  return <>
    <section className="welcome-row">
      <div>
        <span className="eyebrow">يومك مع الذكر</span>
        <h1>{greeting}، <span className="serif-accent">يا رفيق الذكر</span></h1>
        <p className="muted">{date}</p>
      </div>
      <div className="welcome-orb"><span>ذِكر</span><small>طمأنينة</small></div>
    </section>

    <section className="hero-grid">
      <div className="quote-card">
        <div className="quote-top"><span className="quote-icon">“</span><span className="tag"><Sparkles size={13} /> تذكير اليوم</span></div>
        <blockquote>«ألا بذكر الله تطمئن القلوب»</blockquote>
        <p>اجعل لك من يومك لحظة هادئة، فالقليل الدائم أحب.</p>
        <span className="source-line">القرآن الكريم — سورة الرعد، آية 28</span>
      </div>
      <div className="progress-card">
        <div className="card-heading"><div><span className="eyebrow">إنجاز اليوم</span><h2>خطوة هادئة كل يوم</h2></div><span className="mini-date">{new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(new Date())}</span></div>
        <div className="progress-row"><div className="progress-ring" style={{ '--progress': `${progressPercent * 3.6}deg` } as React.CSSProperties}><strong>{progressPercent}%</strong><span>مكتمل</span></div><div className="progress-copy"><strong>{completedCount} من {adhkar.length}</strong><span>أذكار مكتملة</span><div className="tiny-bar"><i style={{ width: `${progressPercent}%` }} /></div><button className="text-link" onClick={() => onGoTo('progress')}>عرض التفاصيل <ArrowLeft size={15} /></button></div></div>
      </div>
    </section>

    <section className="section-block">
      <div className="section-title"><div><span className="eyebrow">الوصول السريع</span><h2>اختر ما يناسب لحظتك</h2></div><button className="text-link" onClick={() => onGoTo('adhkar')}>كل الأذكار <ArrowLeft size={15} /></button></div>
      <div className="quick-grid">{categories.slice(0, 4).map((category, index) => <button className={`quick-card quick-${index + 1}`} key={category.value} onClick={() => onGoTo('adhkar')}><span className="quick-symbol">{category.icon}</span><span><strong>{category.label}</strong><small>{category.hint}</small></span><ChevronLeft size={17} /></button>)}<button className="quick-card tasbeeh-shortcut" onClick={() => onGoTo('tasbeeh')}><span className="quick-symbol"><CircleDot size={18} /></span><span><strong>السبحة الإلكترونية</strong><small>لحظة تسبيح بين يديك</small></span><ChevronLeft size={17} /></button></div>
    </section>

    <section className="section-block lower-grid">
      <div className="continue-card">
        <div className="section-title compact"><div><span className="eyebrow">أكمل من حيث توقفت</span><h2>{lastItem ? lastItem.title : 'ابدأ بخطوتك الأولى'}</h2></div><span className="continue-icon"><Play size={17} fill="currentColor" /></span></div>
        <p>{lastItem ? lastItem.text : 'اختر ذكرًا من المكتبة واجعل هذه اللحظة بداية مداومتك.'}</p>
        <button className="primary-button" onClick={() => lastItem ? onSelect(lastItem) : onGoTo('adhkar')}>{lastItem ? 'متابعة الذكر' : 'استكشف الأذكار'} <ArrowLeft size={17} /></button>
      </div>
      <div className="daily-dhikr-card">
        <div className="section-title compact"><div><span className="eyebrow">ذكر مختار لك</span><h2>{featuredDhikr.title}</h2></div><button className="round-button" onClick={setDailyIndex} aria-label="تغيير الذكر"><RotateCcw size={16} /></button></div>
        <p className="arabic-preview">{featuredDhikr.text}</p>
        <div className="card-footer"><span className="source-line">{featuredDhikr.source}</span><button className="outline-button" onClick={() => onIncrement(featuredDhikr)}><Plus size={15} /> سجّل مرة</button></div>
      </div>
    </section>
  </>
}

function AdhkarView({ searchTerm, setSearchTerm, activeCategory, setActiveCategory, filteredAdhkar, favorites, daily, onToggleFavorite, onSelect, onIncrement }: { searchTerm: string; setSearchTerm: (value: string) => void; activeCategory: AdhkarCategory | 'الكل'; setActiveCategory: (value: AdhkarCategory | 'الكل') => void; filteredAdhkar: Dhikr[]; favorites: string[]; daily: DailyState; onToggleFavorite: (id: string) => void; onSelect: (item: Dhikr) => void; onIncrement: (item: Dhikr) => void }) {
  return <>
    <PageHeader eyebrow="المكتبة الكاملة" title="الأذكار اليومية" description="267 ذكرًا من الملف المرفق، مع بحث سريع وعداد بسيط يساعدك على المداومة." icon={<BookOpen size={21} />} />
    <div className="search-box"><Search size={19} /><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="ابحث عن ذكر أو مناسبة..." /><kbd>/</kbd></div>
    <div className="filter-row"><button className={`filter-chip ${activeCategory === 'الكل' ? 'active' : ''}`} onClick={() => setActiveCategory('الكل')}>الكل <span>{adhkar.length}</span></button>{categories.map((category) => <button key={category.value} className={`filter-chip ${activeCategory === category.value ? 'active' : ''}`} onClick={() => setActiveCategory(category.value)}>{category.label.replace('أذكار ', '')} <span>{getCategoryCount(category.value)}</span></button>)}</div>
    <div className="library-head"><span>{filteredAdhkar.length} ذكرًا</span><span className="verified-label"><Check size={14} /> محفوظة محليًا</span></div>
    <div className="adhkar-list">{filteredAdhkar.map((item) => { const count = daily.counts[item.id] ?? 0; const goal = item.repeat ?? 1; const isDone = count >= goal; return <article className={`adhkar-card ${isDone ? 'is-done' : ''}`} key={item.id} onClick={() => onSelect(item)}><div className="adhkar-card-top"><div className="adhkar-index">{String(adhkar.indexOf(item) + 1).padStart(2, '0')}</div><div className="adhkar-heading"><span className="category-label">{item.category}</span><h3>{item.title}</h3></div><button className={`favorite-button ${favorites.includes(item.id) ? 'saved' : ''}`} onClick={(event) => { event.stopPropagation(); onToggleFavorite(item.id) }} aria-label="حفظ في المفضلة"><Heart size={18} fill={favorites.includes(item.id) ? 'currentColor' : 'none'} /></button></div><p className="adhkar-text">{item.text}</p><div className="adhkar-card-bottom"><span className="source-line"><Info size={13} /> {item.source}</span><div className="count-control"><span>{count} / {goal}</span><button className={isDone ? 'done-button' : 'count-button'} onClick={(event) => { event.stopPropagation(); onIncrement(item) }}>{isDone ? <Check size={16} /> : <Plus size={17} />} {isDone ? 'تم' : 'سجّل'}</button></div></div></article> })}</div>
    {!filteredAdhkar.length && <div className="empty-state"><Search size={26} /><h3>لم نجد ذكرًا مطابقًا</h3><p>جرّب كلمة أخرى أو عد إلى كل الأذكار.</p></div>}
  </>
}

function TasbeehView({ text, count, target, shape, sessions, customDhikr, setCustomDhikr, setTarget, setShape, onSelect, onIncrement, onUndo, onReset, onAddCustom }: { text: string; count: number; target: number; shape: 'circle' | 'digital'; sessions: TasbeehSession[]; customDhikr: string; setCustomDhikr: (value: string) => void; setTarget: (value: number) => void; setShape: (value: 'circle' | 'digital') => void; onSelect: (value: string) => void; onIncrement: () => void; onUndo: () => void; onReset: () => void; onAddCustom: () => void }) {
  const progress = Math.min(100, Math.round((count / target) * 100))
  return <>
    <PageHeader eyebrow="لحظة الذكر" title="السبحة الإلكترونية" description="اختر ذكرك، اضبط هدفك، ودع كل ضغطة تكون لحظة حضور." icon={<CircleDot size={21} />} />
    <div className="tasbeeh-layout"><section className="tasbeeh-main"><div className="tasbeeh-toolbar"><div className="segmented"><button className={shape === 'circle' ? 'active' : ''} onClick={() => setShape('circle')}>دائري</button><button className={shape === 'digital' ? 'active' : ''} onClick={() => setShape('digital')}>رقمي</button></div><span className="session-note"><Bookmark size={15} /> يحفظ تقدمك تلقائيًا</span></div><button className={`tasbeeh-pad ${shape === 'digital' ? 'digital-pad' : ''} ${count === target ? 'complete' : ''}`} onClick={onIncrement} aria-label="زيادة عداد التسبيح">{shape === 'circle' ? <><span className="pad-halo" /><div className="tasbeeh-number">{count}<small>من {target}</small></div><span className="pad-caption">اضغط للعد</span></> : <><span className="digital-label">{text}</span><div className="digital-number">{String(count).padStart(2, '0')}</div><span className="digital-target">الهدف {target}</span></>}</button><div className="tasbeeh-progress"><div className="tiny-bar"><i style={{ width: `${progress}%` }} /></div><span>{progress}% من الجلسة</span></div><div className="tasbeeh-actions"><button className="outline-button" onClick={onUndo}><Undo2 size={16} /> تراجع</button><button className="primary-button" onClick={onIncrement}><Plus size={18} /> عدّ الآن</button><button className="icon-button" onClick={onReset} aria-label="تصفير"><RotateCcw size={18} /></button></div></section><aside className="tasbeeh-side"><div className="side-card"><div className="side-card-title"><div><span className="eyebrow">الذكر الحالي</span><h3>{text}</h3></div><CircleDot size={18} /></div><div className="preset-list">{tasbeehPresets.map((preset) => <button key={preset} className={text === preset ? 'selected' : ''} onClick={() => onSelect(preset)}>{preset}<ChevronLeft size={15} /></button>)}</div><div className="custom-dhikr"><input value={customDhikr} onChange={(event) => setCustomDhikr(event.target.value)} placeholder="أضف ذكرًا مخصصًا" /><button onClick={onAddCustom} aria-label="إضافة الذكر"><Plus size={17} /></button></div></div><div className="side-card target-card"><div className="side-card-title"><div><span className="eyebrow">الهدف</span><h3>{target} مرة</h3></div><SlidersHorizontal size={18} /></div><div className="target-buttons">{[33, 99, 100].map((value) => <button key={value} className={target === value ? 'active' : ''} onClick={() => { setTarget(value); }}>{value}</button>)}<input type="number" min="1" max="9999" value={target} onChange={(event) => setTarget(Math.max(1, Number(event.target.value) || 1))} /></div><span className="hint-text">الأعداد هنا أهداف اختيارية للجلسة.</span></div></aside></div><section className="history-section"><div className="section-title"><div><span className="eyebrow">أثر المداومة</span><h2>جلساتك السابقة</h2></div><span className="session-count">{sessions.length} جلسات محفوظة</span></div>{sessions.length ? <div className="session-list">{sessions.slice(0, 5).map((session) => <div className="session-row" key={session.id}><span className="session-dot"><Check size={14} /></span><div><strong>{session.text}</strong><small>{new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(session.date))}</small></div><b>{session.count}<small> / {session.target}</small></b></div>)}</div> : <div className="empty-history"><Clock3 size={20} /><span>ستظهر جلساتك المكتملة هنا بهدوء.</span></div>}</section></>
}

function ProgressView({ completedCount, progressPercent, daily, history, onGoTo }: { completedCount: number; progressPercent: number; daily: DailyState; history: HistoryDay[]; onGoTo: (tab: Tab) => void }) {
  const categoriesProgress = categories.map((category) => { const items = adhkar.filter((item) => item.category === category.value); const done = items.filter((item) => (daily.counts[item.id] ?? 0) >= (item.repeat ?? 1)).length; return { ...category, done, total: items.length } })
  return <><PageHeader eyebrow="برفق واستمرار" title="إنجازاتي اليومية" description="نظرة هادئة على ما أنجزته اليوم، دون منافسة أو ضغط." icon={<BarChart3 size={21} />} /><section className="stats-grid"><div className="stat-card stat-main"><span className="eyebrow">نسبة اليوم</span><div className="stat-value">{progressPercent}<small>%</small></div><div className="tiny-bar"><i style={{ width: `${progressPercent}%` }} /></div><span>أكملت {completedCount} من {adhkar.length} أذكار</span></div><div className="stat-card"><span className="stat-icon"><CircleDot size={17} /></span><strong>{daily.tasbeeh}</strong><span>تسبيحة اليوم</span></div><div className="stat-card"><span className="stat-icon"><Sparkles size={17} /></span><strong>{history.length}</strong><span>أيام مسجلة</span></div></section><section className="progress-content"><div className="checklist-card"><div className="section-title compact"><div><span className="eyebrow">تفاصيل اليوم</span><h2>على مهل، أنت تتقدم</h2></div><span className="soft-badge"><Check size={13} /> محلي</span></div><div className="checklist">{categoriesProgress.map((item) => <div className="check-row" key={item.value}><span className={`check-mark ${item.done === item.total ? 'done' : ''}`}>{item.done === item.total ? <Check size={15} /> : <span />}</span><div><strong>{item.label}</strong><small>{item.done} من {item.total} مكتملة</small></div><span className="check-percent">{item.total ? Math.round((item.done / item.total) * 100) : 0}%</span></div>)}</div><button className="primary-button full-button" onClick={() => onGoTo('adhkar')}>متابعة الأذكار <ArrowLeft size={16} /></button></div><div className="history-card"><div className="section-title compact"><div><span className="eyebrow">السجل</span><h2>الأيام السابقة</h2></div><Clock3 size={18} /></div>{history.slice(0, 7).map((day) => <div className="history-day" key={day.date}><div><strong>{day.date === todayKey() ? 'اليوم' : new Intl.DateTimeFormat('ar-EG', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${day.date}T12:00:00`))}</strong><small>{day.adhkarCompleted} أذكار · {day.tasbeeh} تسبيحة</small></div><div className="history-bar"><i style={{ width: `${Math.min(100, Math.max(day.adhkarCompleted / adhkar.length * 100, day.tasbeeh ? 24 : 0))}%` }} /></div></div>)}{!history.length && <p className="muted">ابدأ اليوم، وسيظهر أثرك هنا.</p>}</div></section></>
}

function SettingsView({ theme, setTheme, fontScale, setFontScale, settings, setSettings, shape, setShape }: { theme: 'light' | 'dark'; setTheme: (value: 'light' | 'dark') => void; fontScale: 'normal' | 'large'; setFontScale: (value: 'normal' | 'large') => void; settings: { sound: boolean; vibration: boolean; morningReminder: boolean; eveningReminder: boolean; sleepReminder: boolean }; setSettings: React.Dispatch<React.SetStateAction<{ sound: boolean; vibration: boolean; morningReminder: boolean; eveningReminder: boolean; sleepReminder: boolean }>>; shape: 'circle' | 'digital'; setShape: (value: 'circle' | 'digital') => void }) {
  const updateSetting = (key: keyof typeof settings) => setSettings((previous) => ({ ...previous, [key]: !previous[key] }))
  return <><PageHeader eyebrow="مساحتك الخاصة" title="الإعدادات" description="اجعل التجربة أقرب إلى إيقاعك اليومي." icon={<SettingsIcon size={21} />} /><div className="settings-grid"><section className="settings-card"><div className="settings-heading"><span className="settings-icon"><Sun size={18} /></span><div><h3>المظهر</h3><p>اختر ما يريح عينيك.</p></div></div><div className="setting-control"><span>الوضع</span><div className="segmented"><button className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')}><Sun size={15} /> نهاري</button><button className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}><Moon size={15} /> ليلي</button></div></div><div className="setting-control"><span>حجم نص الأذكار</span><div className="segmented"><button className={fontScale === 'normal' ? 'active' : ''} onClick={() => setFontScale('normal')}>مريح</button><button className={fontScale === 'large' ? 'active' : ''} onClick={() => setFontScale('large')}>كبير</button></div></div></section><section className="settings-card"><div className="settings-heading"><span className="settings-icon"><CircleDot size={18} /></span><div><h3>السبحة</h3><p>اختصر الطريق إلى الذكر.</p></div></div><div className="setting-control"><span>الشكل الافتراضي</span><div className="segmented"><button className={shape === 'circle' ? 'active' : ''} onClick={() => setShape('circle')}>دائري</button><button className={shape === 'digital' ? 'active' : ''} onClick={() => setShape('digital')}>رقمي</button></div></div><div className="setting-list-row"><span>الاهتزاز عند العد<Vibrate size={15} /></span><Toggle checked={settings.vibration} onClick={() => updateSetting('vibration')} /></div><div className="setting-list-row"><span>الصوت عند العد{settings.sound ? <Volume2 size={15} /> : <VolumeX size={15} />}</span><Toggle checked={settings.sound} onClick={() => updateSetting('sound')} /></div></section><section className="settings-card"><div className="settings-heading"><span className="settings-icon"><Bell size={18} /></span><div><h3>التذكيرات</h3><p>اختيارية، هادئة، وتحت سيطرتك.</p></div></div><div className="setting-list-row"><span>أذكار الصباح</span><Toggle checked={settings.morningReminder} onClick={() => updateSetting('morningReminder')} /></div><div className="setting-list-row"><span>أذكار المساء</span><Toggle checked={settings.eveningReminder} onClick={() => updateSetting('eveningReminder')} /></div><div className="setting-list-row"><span>أذكار النوم</span><Toggle checked={settings.sleepReminder} onClick={() => updateSetting('sleepReminder')} /></div><p className="settings-note"><Info size={15} /> التذكيرات في هذه النسخة تحفظ اختيارك، وسيتم ربط إشعارات الجهاز في خطوة لاحقة.</p></section><section className="settings-card about-card"><div className="about-mark">ح</div><div><h3>حصن المسلم</h3><p>بياناتك تبقى على جهازك في هذه النسخة. لا حساب، لا تتبع، ولا ازدحام.</p><span className="version-label">نسخة تجريبية عملية · 0.1</span></div></section></div></>
}

function Toggle({ checked, onClick }: { checked: boolean; onClick: () => void }) { return <button className={`toggle ${checked ? 'checked' : ''}`} onClick={onClick} aria-pressed={checked}><span /></button> }

function PageHeader({ eyebrow, title, description, icon }: { eyebrow: string; title: string; description: string; icon: React.ReactNode }) { return <section className="page-header"><div className="page-title-icon">{icon}</div><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div></section> }

function NavItem({ active, icon, label, onClick, accent }: { active: boolean; icon: React.ReactNode; label: string; onClick: () => void; accent?: boolean }) { return <button className={`nav-item ${active ? 'active' : ''} ${accent ? 'nav-accent' : ''}`} onClick={onClick}>{icon}<span>{label}</span></button> }

function DhikrDetail({ item, count, favorite, onClose, onIncrement, onToggleFavorite, onCopy, onShare }: { item: Dhikr; count: number; favorite: boolean; onClose: () => void; onIncrement: () => void; onToggleFavorite: () => void; onCopy: () => void; onShare: () => void }) { const goal = item.repeat ?? 1; return <div className="modal-backdrop" onClick={onClose}><div className="detail-modal" onClick={(event) => event.stopPropagation()}><div className="modal-header"><div><span className="category-label">{item.category}</span><h2>{item.title}</h2></div><button className="icon-button" onClick={onClose} aria-label="إغلاق"><X size={19} /></button></div><div className="detail-text">{item.text}</div><div className="detail-meta"><span><Info size={14} /> {item.source}</span>{item.note && <p>{item.note}</p>}</div><div className="detail-count"><div><span>التكرار</span><strong>{count} <small>/ {goal}</small></strong></div><div className="detail-bar"><i style={{ width: `${Math.min(100, count / goal * 100)}%` }} /></div></div><div className="modal-actions"><button className="primary-button grow" onClick={onIncrement}>{count >= goal ? <Check size={17} /> : <Plus size={17} />} {count >= goal ? 'مكتمل اليوم' : 'سجّل تكرارًا'}</button><button className={`icon-button ${favorite ? 'saved-icon' : ''}`} onClick={onToggleFavorite} aria-label="المفضلة"><Heart size={18} fill={favorite ? 'currentColor' : 'none'} /></button><button className="icon-button" onClick={onCopy} aria-label="نسخ"><Copy size={18} /></button><button className="icon-button" onClick={onShare} aria-label="مشاركة"><Share2 size={18} /></button></div></div></div> }

export default App
