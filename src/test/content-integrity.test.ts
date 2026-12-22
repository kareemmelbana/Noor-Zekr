import { describe, expect, it } from "vitest";
import { quranSurahs } from "@/data/quran";
import { quranDuas } from "@/data/quran-duas";
import { occasions } from "@/data/occasions";

describe("content integrity", () => {
  it("contains the complete, consecutively numbered Quran index", () => {
    expect(quranSurahs).toHaveLength(114);
    expect(quranSurahs.reduce((sum, surah) => sum + surah.ayahs.length, 0)).toBe(6236);
    quranSurahs.forEach((surah, index) => {
      expect(surah.number).toBe(index + 1);
      surah.ayahs.forEach((ayah, verseIndex) => {
        expect(ayah.numberInSurah).toBe(verseIndex + 1);
        expect(ayah.text.trim().length).toBeGreaterThan(0);
      });
    });
  });
  it("resolves selected Quran prayers and keeps occasion identifiers unique", () => {
    expect(quranDuas.length).toBeGreaterThan(25);
    expect(new Set(quranDuas.map((dua) => dua.reference)).size).toBe(quranDuas.length);
    expect(new Set(occasions.map((item) => item.id)).size).toBe(occasions.length);
    expect(occasions.every((item) => item.reference && item.url.startsWith("https://"))).toBe(true);
  });
});
