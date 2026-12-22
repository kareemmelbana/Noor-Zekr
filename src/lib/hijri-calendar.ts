const parts = new Intl.DateTimeFormat("en-GB-u-ca-islamic-umalqura", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function addCalendarDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86400000);
}

export function hijriDateParts(date: Date) {
  const values = parts.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(values.find((part) => part.type === type)?.value);
  return { day: get("day"), month: get("month"), year: get("year") };
}

export function startOfHijriMonth(date: Date): Date {
  return addCalendarDays(date, 1 - hijriDateParts(date).day);
}

export function moveHijriMonth(date: Date, direction: -1 | 1): Date {
  const start = startOfHijriMonth(date);
  return startOfHijriMonth(addCalendarDays(start, direction === 1 ? 32 : -1));
}

export function hijriMonthDays(date: Date): Date[] {
  const start = startOfHijriMonth(date);
  const next = moveHijriMonth(start, 1);
  const count = Math.round((next.getTime() - start.getTime()) / 86400000);
  return Array.from({ length: count }, (_, index) => addCalendarDays(start, index));
}
