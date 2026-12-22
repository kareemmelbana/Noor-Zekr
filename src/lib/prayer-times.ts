export type Coordinates = { latitude: number; longitude: number };
export type PrayerMethod = "egypt" | "mwl";
export type City = Coordinates & { name: string; timeZone: string };

export const cities: City[] = [
  { name: "القاهرة", latitude: 30.0444, longitude: 31.2357, timeZone: "Africa/Cairo" },
  { name: "الجيزة", latitude: 30.0131, longitude: 31.2089, timeZone: "Africa/Cairo" },
  { name: "الإسكندرية", latitude: 31.2001, longitude: 29.9187, timeZone: "Africa/Cairo" },
  { name: "الدقهلية · المنصورة", latitude: 31.0409, longitude: 31.3785, timeZone: "Africa/Cairo" },
  { name: "الشرقية · الزقازيق", latitude: 30.5877, longitude: 31.502, timeZone: "Africa/Cairo" },
  { name: "القليوبية · بنها", latitude: 30.466, longitude: 31.184, timeZone: "Africa/Cairo" },
  { name: "البحيرة · دمنهور", latitude: 31.0341, longitude: 30.4682, timeZone: "Africa/Cairo" },
  { name: "كفر الشيخ", latitude: 31.1107, longitude: 30.9388, timeZone: "Africa/Cairo" },
  { name: "الغربية · طنطا", latitude: 30.7865, longitude: 31.0004, timeZone: "Africa/Cairo" },
  { name: "المنوفية · شبين الكوم", latitude: 30.5549, longitude: 31.009, timeZone: "Africa/Cairo" },
  { name: "دمياط", latitude: 31.4165, longitude: 31.8144, timeZone: "Africa/Cairo" },
  { name: "بورسعيد", latitude: 31.2653, longitude: 32.3019, timeZone: "Africa/Cairo" },
  { name: "الإسماعيلية", latitude: 30.5965, longitude: 32.2715, timeZone: "Africa/Cairo" },
  { name: "السويس", latitude: 29.9668, longitude: 32.5498, timeZone: "Africa/Cairo" },
  { name: "الفيوم", latitude: 29.3084, longitude: 30.8428, timeZone: "Africa/Cairo" },
  { name: "بني سويف", latitude: 29.0661, longitude: 31.0994, timeZone: "Africa/Cairo" },
  { name: "المنيا", latitude: 28.0871, longitude: 30.7618, timeZone: "Africa/Cairo" },
  { name: "أسيوط", latitude: 27.1783, longitude: 31.1859, timeZone: "Africa/Cairo" },
  { name: "سوهاج", latitude: 26.5569, longitude: 31.6948, timeZone: "Africa/Cairo" },
  { name: "قنا", latitude: 26.1551, longitude: 32.716, timeZone: "Africa/Cairo" },
  { name: "الأقصر", latitude: 25.6872, longitude: 32.6396, timeZone: "Africa/Cairo" },
  { name: "أسوان", latitude: 24.0889, longitude: 32.8998, timeZone: "Africa/Cairo" },
  {
    name: "البحر الأحمر · الغردقة",
    latitude: 27.2579,
    longitude: 33.8116,
    timeZone: "Africa/Cairo",
  },
  { name: "شمال سيناء · العريش", latitude: 31.1316, longitude: 33.7984, timeZone: "Africa/Cairo" },
  { name: "جنوب سيناء · الطور", latitude: 28.2418, longitude: 33.6233, timeZone: "Africa/Cairo" },
  {
    name: "الوادي الجديد · الخارجة",
    latitude: 25.439,
    longitude: 30.558,
    timeZone: "Africa/Cairo",
  },
  { name: "مطروح", latitude: 31.3543, longitude: 27.2373, timeZone: "Africa/Cairo" },
  {
    name: "العاصمة الإدارية الجديدة",
    latitude: 30.0131,
    longitude: 31.7417,
    timeZone: "Africa/Cairo",
  },
  { name: "شرم الشيخ", latitude: 27.9158, longitude: 34.3301, timeZone: "Africa/Cairo" },
  { name: "مكة المكرمة", latitude: 21.4225, longitude: 39.8262, timeZone: "Asia/Riyadh" },
  { name: "المدينة المنورة", latitude: 24.4672, longitude: 39.6111, timeZone: "Asia/Riyadh" },
  { name: "الرياض", latitude: 24.7136, longitude: 46.6753, timeZone: "Asia/Riyadh" },
  { name: "دبي", latitude: 25.2048, longitude: 55.2708, timeZone: "Asia/Dubai" },
  { name: "عمّان", latitude: 31.9539, longitude: 35.9106, timeZone: "Asia/Amman" },
  { name: "لندن", latitude: 51.5072, longitude: -0.1276, timeZone: "Europe/London" },
];

const rad = Math.PI / 180;
const deg = 180 / Math.PI;

export function qiblaBearing({ latitude, longitude }: Coordinates) {
  const lat = latitude * rad;
  const kaabaLat = 21.4225 * rad;
  const delta = (39.8262 - longitude) * rad;
  return (
    (Math.atan2(
      Math.sin(delta),
      Math.cos(lat) * Math.tan(kaabaLat) - Math.sin(lat) * Math.cos(delta),
    ) *
      deg +
      360) %
    360
  );
}

function zoneOffsetHours(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const part = (key: string) => Number(parts.find((p) => p.type === key)?.value);
  return (
    (Date.UTC(
      part("year"),
      part("month") - 1,
      part("day"),
      part("hour"),
      part("minute"),
      part("second"),
    ) -
      date.getTime()) /
    3600000
  );
}

// Approximate solar position using the fractional-year equations.
// Times are local clock hours. Events below the horizon may be unavailable.
export function prayerTimes(dateString: string, city: City, method: PrayerMethod, hanafi = false) {
  const [year = 0, month = 1, day = 1] = dateString.split("-").map(Number);
  const noon = new Date(Date.UTC(year, month - 1, day, 12));
  const dayOfYear = (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86400000 + 1;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const equation =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const declination =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);
  const latitude = city.latitude * rad;
  const solarNoon = 12 + zoneOffsetHours(noon, city.timeZone) - city.longitude / 15 - equation / 60;
  const angleHours = (altitude: number): number | null => {
    const cosine =
      (Math.sin(altitude * rad) - Math.sin(latitude) * Math.sin(declination)) /
      (Math.cos(latitude) * Math.cos(declination));
    return Math.abs(cosine) > 1 ? null : (Math.acos(cosine) * deg) / 15;
  };
  const before = (angle: number) => {
    const hours = angleHours(angle);
    return hours === null ? null : solarNoon - hours;
  };
  const after = (angle: number) => {
    const hours = angleHours(angle);
    return hours === null ? null : solarNoon + hours;
  };
  const asrAltitude =
    Math.atan(1 / ((hanafi ? 2 : 1) + Math.tan(Math.abs(latitude - declination)))) * deg;
  return [
    { name: "الفجر", time: before(method === "egypt" ? -19.5 : -18) },
    { name: "الشروق", time: before(-0.833) },
    { name: "الظهر", time: solarNoon },
    { name: "العصر", time: after(asrAltitude) },
    { name: "المغرب", time: after(-0.833) },
    { name: "العشاء", time: after(method === "egypt" ? -17.5 : -17) },
  ];
}

export function formatPrayerTime(time: number | null, clock: "12" | "24" = "24") {
  if (time === null || !Number.isFinite(time)) return "غير متاح";
  const minutes = ((Math.round(time * 60) % 1440) + 1440) % 1440;
  if (clock === "12") {
    const hour = Math.floor(minutes / 60);
    return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "ص" : "م"}`;
  }
  return `${Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0")}:${(minutes % 60).toString().padStart(2, "0")}`;
}

export function todayInZone(timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (key: string) => parts.find((p) => p.type === key)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function currentWird(
  times: ReturnType<typeof prayerTimes>,
  localMinutes: number,
): "morning" | "quran" | "evening" | "sleep" | null {
  const at = (name: string) => times.find((event) => event.name === name)?.time ?? null;
  const fajr = at("الفجر");
  const dhuhr = at("الظهر");
  const asr = at("العصر");
  const isha = at("العشاء");
  if (fajr === null || dhuhr === null || asr === null || isha === null) return null;
  if (localMinutes >= fajr * 60 && localMinutes < dhuhr * 60) return "morning";
  if (localMinutes >= dhuhr * 60 && localMinutes < asr * 60) return "quran";
  if (localMinutes >= asr * 60 && localMinutes < isha * 60) return "evening";
  return "sleep";
}
