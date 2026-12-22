import { useEffect, useState } from "react";
import { cities, type City, type PrayerMethod } from "./prayer-times";

type Preferences = { cityIndex: number; method: PrayerMethod; hanafi: boolean; clock: "12" | "24"; customCity?: City };
const key = "noor-prayer-preferences-v1";
const defaults: Preferences = { cityIndex: 0, method: "egypt", hanafi: false, clock: "24" };
const changed = "noor-prayer-preferences-changed";

function readPreferences(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "{}") as Partial<Preferences>;
    return {
      cityIndex:
        typeof value.cityIndex === "number" && cities[value.cityIndex] ? value.cityIndex : 0,
      method: value.method === "mwl" ? "mwl" : "egypt",
      hanafi: value.hanafi === true,
      clock: value.clock === "12" ? "12" : "24",
      customCity: value.customCity && Number.isFinite(value.customCity.latitude) && Number.isFinite(value.customCity.longitude) && typeof value.customCity.timeZone === "string" ? value.customCity : undefined,
    };
  } catch {
    return defaults;
  }
}

export function preferredCity(preferences: Preferences): City {
  return preferences.customCity ?? cities[preferences.cityIndex] ?? cities[0]!;
}

export function usePrayerPreferences() {
  const [preferences, setPreferences] = useState<Preferences>(defaults);
  useEffect(() => {
    const refresh = () => setPreferences(readPreferences());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(changed, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(changed, refresh);
    };
  }, []);
  function update(patch: Partial<Preferences>) {
    const next = { ...readPreferences(), ...patch };
    if ("cityIndex" in patch && !("customCity" in patch)) next.customCity = undefined;
    setPreferences(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      return;
    }
    window.dispatchEvent(new Event(changed));
  }
  return { preferences, update };
}
