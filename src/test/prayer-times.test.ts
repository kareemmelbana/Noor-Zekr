import { describe, expect, it } from "vitest";
import { cities, currentWird, formatPrayerTime, prayerTimes, qiblaBearing } from "@/lib/prayer-times";

describe("prayer calculations", () => {
  it("matches the published Cairo times for 21 December 2026", () => {
    expect(
      prayerTimes("2026-12-21", cities[0]!, "egypt").map((event) => formatPrayerTime(event.time)),
    ).toEqual(["05:14", "06:47", "11:53", "14:41", "16:59", "18:22"]);
  });
  it("calculates a plausible direction from Cairo toward Mecca", () => {
    expect(qiblaBearing(cities[0]!)).toBeGreaterThan(130);
    expect(qiblaBearing(cities[0]!)).toBeLessThan(140);
  });
  it("orders the daily events and accounts for the Asr method", () => {
    const normal = prayerTimes("2026-12-21", cities[0]!, "egypt");
    const hanafi = prayerTimes("2026-12-21", cities[0]!, "egypt", true);
    expect(normal).toHaveLength(6);
    expect(normal.every((event) => event.time !== null)).toBe(true);
    expect(normal[0]!.time!).toBeLessThan(normal[1]!.time!);
    expect(hanafi[3]!.time!).toBeGreaterThan(normal[3]!.time!);
    expect(formatPrayerTime(5.5)).toBe("05:30");
    expect(formatPrayerTime(5.5, "12")).toBe("5:30 ص");
    expect(formatPrayerTime(12, "12")).toBe("12:00 م");
    expect(formatPrayerTime(0, "12")).toBe("12:00 ص");
    expect(formatPrayerTime(23.999, "12")).toBe("12:00 ص");
    expect(formatPrayerTime(null)).toBe("غير متاح");
  });
  it("keeps the night reminder active across midnight and changes with the selected city", () => {
    const cairo = prayerTimes("2026-12-21", cities[0]!, "egypt");
    const london = prayerTimes("2026-12-21", cities.find((city) => city.name === "لندن")!, "egypt");
    expect(currentWird(cairo, 0)).toBe("sleep");
    expect(currentWird(cairo, 23 * 60)).toBe("sleep");
    expect(currentWird(cairo, 12 * 60)).toBe("quran");
    expect(currentWird(cairo, 17 * 60)).toBe("evening");
    expect(cairo[0]!.time).not.toBe(london[0]!.time);
    expect(currentWird([], 12 * 60)).toBeNull();
  });
});
