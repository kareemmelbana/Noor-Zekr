import { beforeEach, describe, expect, it } from "vitest";
import {
  activityStreak,
  localDay,
  resetDhikr,
  saveSurah,
  setActivity,
  setDhikrRemaining,
  shiftDay,
  streakFor,
  toggleBookmark,
} from "@/lib/daily-progress";

describe("daily progress", () => {
  beforeEach(() => localStorage.clear());

  it("keeps a streak through yesterday and stops at a missing day", () => {
    const days = {
      "2026-12-20": ["morning" as const],
      "2026-12-19": ["quran" as const],
      "2026-12-17": ["dua" as const],
    };
    expect(streakFor(days, "2026-12-21")).toBe(2);
    expect(streakFor(days, "2026-12-22")).toBe(0);
    expect(shiftDay("2027-01-01", -1)).toBe("2026-12-31");
  });

  it("stores each activity once and allows undoing it", () => {
    setActivity("morning", true);
    setActivity("morning", true);
    saveSurah(112);
    const data = JSON.parse(localStorage.getItem("noor-remembrance-progress-v1")!);
    expect(data.days[localDay()]).toEqual(["morning"]);
    expect(data.lastSurah).toBe(112);
    setActivity("morning", false);
    expect(
      JSON.parse(localStorage.getItem("noor-remembrance-progress-v1")!).days[localDay()],
    ).toEqual([]);
  });

  it("tracks individual streaks, counters and bookmarks", () => {
    const days = { "2026-12-21": ["morning" as const], "2026-12-20": ["quran" as const] };
    expect(activityStreak(days, "2026-12-21", "morning")).toBe(1);
    expect(activityStreak(days, "2026-12-21", "quran")).toBe(1);
    setDhikrRemaining("morning-test", 2);
    toggleBookmark(2, 255);
    let data = JSON.parse(localStorage.getItem("noor-remembrance-progress-v1")!);
    expect(data.dhikrCounts[localDay()]["morning-test"]).toBe(2);
    expect(data.bookmarks).toEqual([{ surah: 2, ayah: 255 }]);
    resetDhikr(["morning-test"]);
    toggleBookmark(2, 255);
    data = JSON.parse(localStorage.getItem("noor-remembrance-progress-v1")!);
    expect(data.dhikrCounts[localDay()]).toEqual({});
    expect(data.bookmarks).toEqual([]);
  });
});
