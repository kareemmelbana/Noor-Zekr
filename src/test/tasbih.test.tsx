import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Tasbih } from "@/components/tasbih";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it("adds a custom dhikr and restores its count after remounting", () => {
  const view = render(<Tasbih />);
  fireEvent.change(screen.getByPlaceholderText("اكتب الذكر هنا"), {
    target: { value: "سبحان الله وبحمده" },
  });
  fireEvent.click(screen.getByRole("button", { name: "إضافة الذكر" }));
  fireEvent.click(screen.getByRole("button", { name: /تسبيح، العدد الحالي/ }));
  view.unmount();
  render(<Tasbih />);
  expect(screen.getByRole("button", { name: /سبحان الله وبحمده/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getByRole("button", { name: /تسبيح، العدد الحالي 1/ })).toBeInTheDocument();
});

it("adds the five reviewed adhkar while preserving existing counters and custom beads", () => {
  localStorage.setItem(
    "noor-tasbih-v1",
    JSON.stringify({
      beads: [
        { text: "سبحان الله", count: 12 },
        { text: "ذكري الخاص", count: 4 },
      ],
      selected: "ذكري الخاص",
    }),
  );

  render(<Tasbih />);

  expect(screen.getByRole("button", { name: /لا حول ولا قوة إلا بالله/ })).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /اللهم صل على سيدنا محمد وعلى آله وصحبه وسلم/ }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /سبحان الله ١٢/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /قراءة قل هو الله أحد/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /أستغفر الله العظيم/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /ذكري الخاص/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getByRole("button", { name: /تسبيح، العدد الحالي 4/ })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /صحيح البخاري · ٦٤٠٥/ })).toHaveAttribute(
    "href",
    "https://sunnah.com/bukhari:6405",
  );
  expect(screen.getByRole("link", { name: /صحيح مسلم · ٨١١أ/ })).toHaveAttribute(
    "href",
    "https://sunnah.com/muslim:811a",
  );
});
