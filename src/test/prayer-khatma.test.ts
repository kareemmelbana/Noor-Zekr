import { describe, expect, it } from "vitest";
import { allocateDay, dailyVerseTarget } from "../lib/khatma-plan";

describe("توزيع ورد الختمة", () => {
  const plan = { startDay: "2026-12-01", days: 30, cursor: 1, allocation: null };

  it("يوزع الآيات على المدة المختارة", () => {
    expect(allocateDay(plan, "2026-12-01")).toEqual({
      day: "2026-12-01",
      start: 1,
      end: 208,
    });
  });

  it("يحافظ على توزيع اليوم بعد تسجيل ورد", () => {
    const allocation = allocateDay(plan, "2026-12-01");
    expect(allocateDay({ ...plan, cursor: 42, allocation }, "2026-12-01")).toEqual(allocation);
  });

  it("يمد الخطة عند فوات أيام دون مضاعفة الورد", () => {
    const allocation = allocateDay({ ...plan, cursor: 209 }, "2026-12-31");
    expect(allocation).toEqual({ day: "2026-12-31", start: 209, end: 416 });
  });
  it("يعيد تقدير الورد اليومي عند تغيير مدة الختمة", () => {
    expect(dailyVerseTarget(7)).toBe(891);
    expect(dailyVerseTarget(30)).toBe(208);
    expect(dailyVerseTarget(60)).toBe(104);
    expect(allocateDay({ ...plan, days: 7 }, "2026-12-01")).toMatchObject({ start: 1, end: 891 });
  });
});
