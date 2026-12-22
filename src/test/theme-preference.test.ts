import { describe, expect, it } from "vitest";
import { shouldUseDarkTheme } from "@/lib/theme-preference";

describe("theme preference", () => {
  it("uses night mode when there is no saved preference", () => {
    expect(shouldUseDarkTheme(null)).toBe(true);
  });

  it("respects a saved night or day choice", () => {
    expect(shouldUseDarkTheme("dark")).toBe(true);
    expect(shouldUseDarkTheme("light")).toBe(false);
    expect(shouldUseDarkTheme("unexpected")).toBe(true);
  });
});
