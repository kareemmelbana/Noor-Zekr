import { describe, expect, it } from "vitest";
import {
  hijriDateParts,
  hijriMonthDays,
  moveHijriMonth,
  startOfHijriMonth,
} from "../lib/hijri-calendar";

describe("التقويم الهجري", () => {
  it("يعرض الشهر الهجري كاملًا عبر حدود الشهر الميلادي", () => {
    const date = new Date("2026-12-21T12:00:00Z");
    const start = startOfHijriMonth(date);
    const days = hijriMonthDays(date);
    expect(hijriDateParts(start).day).toBe(1);
    expect([29, 30]).toContain(days.length);
    expect(days.map((day) => hijriDateParts(day).day)).toEqual(
      Array.from({ length: days.length }, (_, index) => index + 1),
    );
    expect(moveHijriMonth(moveHijriMonth(start, 1), -1).getTime()).toBe(start.getTime());
  });

  it("يتنقل بين السنوات الهجرية", () => {
    let month = startOfHijriMonth(new Date("2026-12-21T12:00:00Z"));
    for (let i = 0; i < 24; i++) month = moveHijriMonth(month, 1);
    expect(hijriDateParts(month).year).toBeGreaterThan(
      hijriDateParts(new Date("2026-12-21T12:00:00Z")).year,
    );
  });
});
