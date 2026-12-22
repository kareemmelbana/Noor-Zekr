import { createFileRoute } from "@tanstack/react-router";
import { TodayDashboard } from "@/components/today-dashboard";
import { LibraryHub } from "@/components/library-hub";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "نور وذِكر | لوحة اليوم" },
      {
        name: "description",
        content: "مواقيت الصلاة في مصر، ورد القرآن والأذكار، ومكتبة العبادة اليومية.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <div className="home page-wrap">
      <TodayDashboard />
      <LibraryHub />
    </div>
  );
}
