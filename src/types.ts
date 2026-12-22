export type Tab = 'home' | 'adhkar' | 'tasbeeh' | 'progress' | 'settings'

export type AdhkarCategory = string

export type Dhikr = {
  id: string
  title: string
  category: AdhkarCategory
  text: string
  repeat?: number
  source: string
  note?: string
  featured?: boolean
}

export type TasbeehSession = {
  id: string
  text: string
  count: number
  target: number
  date: string
}

export type DailyState = {
  date: string
  counts: Record<string, number>
  tasbeeh: number
  lastActivity?: { kind: 'dhikr' | 'tasbeeh'; id?: string; title: string }
}

export type HistoryDay = {
  date: string
  adhkarCompleted: number
  tasbeeh: number
}
