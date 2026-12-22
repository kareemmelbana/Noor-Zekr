import { describe, expect, it } from "vitest";
import { addCalendarDays, hijriDateParts } from "@/lib/hijri-calendar";
import { daysUntilRamadan } from "@/lib/ramadan-countdown";

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

describe("Ramadan countdown", () => {
  it("counts down to the first day of Ramadan and reports when Ramadan has started", () => {
    const start = new Date("2026-01-01T12:00:00.000Z");
    const ramadanStart = Array.from({ length: 370 }, (_, offset) =>
      addCalendarDays(start, offset),
    ).find((date) => {
      const parts = hijriDateParts(date);
      return parts.month === 9 && parts.day === 1;
    });

    expect(ramadanStart).toBeDefined();
    expect(daysUntilRamadan(isoDate(addCalendarDays(ramadanStart!, -1)))).toBe(1);
    expect(daysUntilRamadan(isoDate(ramadanStart!))).toBe(0);
    expect(daysUntilRamadan(isoDate(addCalendarDays(ramadanStart!, 4)))).toBe(0);
  });

  it("returns null for invalid dates", () => {
    expect(daysUntilRamadan("not-a-date")).toBeNull();
  });
});
