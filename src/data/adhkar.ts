import rawCatalog from './adhkar.json'
import type { AdhkarCategory, Dhikr } from '../types'

type RawItem = { id: number; text: string; count: number }
type RawGroup = { id: number; category: string; array: RawItem[] }

const catalog = rawCatalog as RawGroup[]

const iconFor = (category: string) => {
  if (/صباح|استيقاظ|هلال|شمس/.test(category)) return '☼'
  if (/مساء|نوم|ليل|حلم/.test(category)) return '☾'
  if (/صلاة|ركوع|سجود|تشهد|أذان|وتر/.test(category)) return '✦'
  if (/طعام|صائم|شراب|عطاس/.test(category)) return '⋄'
  if (/سفر|ركوب|مسافر/.test(category)) return '↗'
  if (/مريض|ميت|قبور|مصيبة/.test(category)) return '♡'
  return '⌁'
}

const hintFor = (category: string) => {
  if (/صباح|مساء|نوم|استيقاظ/.test(category)) return 'ورد يومي ومناسبة متكررة'
  if (/صلاة|وضوء|أذان|مسجد/.test(category)) return 'ذكر مرتبط بالعبادة'
  if (/سفر|طعام|لبس|منزل/.test(category)) return 'دعاء من اليوم والليلة'
  return 'دعاء وذكر للمناسبة'
}

export const categories: { label: string; value: AdhkarCategory; icon: string; hint: string }[] = catalog.map((group) => ({
  label: group.category,
  value: group.category,
  icon: iconFor(group.category),
  hint: hintFor(group.category),
}))

export const adhkar: Dhikr[] = catalog.flatMap((group) => group.array.map((item) => ({
  id: `group-${group.id}-item-${item.id}`,
  title: group.category,
  category: group.category,
  text: item.text.trim(),
  repeat: Math.max(1, Number(item.count) || 1),
  source: `حصن المسلم — ${group.category}`,
  note: item.count > 1 ? `التكرار المذكور في الملف: ${item.count} مرة.` : undefined,
  featured: group.id === 1 && item.id <= 3,
})))

export const tasbeehPresets = [
  'سُبْحَانَ اللَّهِ',
  'الْحَمْدُ لِلَّهِ',
  'اللَّهُ أَكْبَرُ',
  'لَا إِلَهَ إِلَّا اللَّهُ',
  'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
  'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
  'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
  'سُبْحَانَ اللَّهِ الْعَظِيمِ',
  'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
]

export const getCategoryCount = (category: AdhkarCategory) => adhkar.filter((dhikr) => dhikr.category === category).length
