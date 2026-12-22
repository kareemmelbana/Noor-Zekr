import { addCalendarDays, hijriDateParts } from "@/lib/hijri-calendar";

/** Days until the next 1 Ramadan in the Umm al-Qura calendar for an ISO date. */
export function daysUntilRamadan(date: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const today = new Date(`${date}T12:00:00.000Z`);
  if (Number.isNaN(today.getTime())) return null;
  const current = hijriDateParts(today);
  if (!Number.isFinite(current.month)) return null;
  if (current.month === 9) return 0;

  for (let offset = 1; offset <= 370; offset += 1) {
    const candidate = hijriDateParts(addCalendarDays(today, offset));
    if (candidate.month === 9 && candidate.day === 1) return offset;
  }
  return null;
}
