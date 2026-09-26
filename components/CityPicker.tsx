"use client";

import { useEffect, useState } from "react";
import { IconCheck } from "@tabler/icons-react";
import { selectCityAction } from "@/lib/actions";
import { CITIES } from "@/lib/cities";
import { nearestCity } from "@/lib/geo";
import { Button, Input } from "./ui";
import { Toggle } from "./Toggle";
import { AuthShell } from "./AuthShell";

type GeoStatus = "idle" | "locating" | "located" | "denied" | "unavailable";

// initialCity: set when changing an existing city — preselect it and skip the
// automatic geolocation prompt, since the person came here to choose by hand.
export default function CityPicker({ initialCity }: { initialCity?: string }) {
  const [query, setQuery] = useState("");
  const [autoLocate, setAutoLocate] = useState(!initialCity);
  const [geoStatus, setGeoStatus] = useState<GeoStatus>("idle");
  const [selectedCity, setSelectedCity] = useState<string | null>(initialCity ?? null);
  const [showSettingsHelp, setShowSettingsHelp] = useState(false);

  function detectLocation() {
    if (!("geolocation" in navigator)) {
      setGeoStatus("unavailable");
      return;
    }
    setGeoStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const city = nearestCity(pos.coords.latitude, pos.coords.longitude);
        setSelectedCity(city.id);
        setGeoStatus("located");
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setAutoLocate(false);
          setGeoStatus("denied");
        } else {
          setGeoStatus("unavailable");
        }
      },
      { timeout: 8000 }
    );
  }

  // First open, toggle defaults on -> ask for permission once. This kicks off
  // a real external API call (not a derived-state adjustment), so the initial
  // setState inside it is intentional despite the lint rule's default heuristic.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (autoLocate && geoStatus === "idle") detectLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleToggleChange(next: boolean) {
    if (!next) {
      setAutoLocate(false);
      setGeoStatus("idle");
      setShowSettingsHelp(false);
      return;
    }

    setAutoLocate(true);

    // Re-enabling: check the remembered permission state before re-prompting.
    if (typeof navigator !== "undefined" && "permissions" in navigator) {
      try {
        const status = await navigator.permissions.query({ name: "geolocation" });
        if (status.state === "denied") {
          // Can't actually turn on — reflect that in the toggle instead of
          // leaving it lit while nothing is happening behind it.
          setAutoLocate(false);
          setGeoStatus("denied");
          setShowSettingsHelp(true);
          return;
        }
      } catch {
        // Permissions API not fully supported here — fall through to a direct request.
      }
    }
    detectLocation();
  }

  const filtered = CITIES.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <AuthShell>
      <h1 className="font-display text-2xl font-bold text-ink-900">Выберите город</h1>
      <p className="mt-2 text-sm text-ink-500">
        Мы покажем специалистов и услуги, доступные в вашем городе
      </p>

      <div className="mt-5 rounded-2xl border border-ink-100 bg-white p-4">
        <Toggle
          id="auto-locate"
          label="Определять город автоматически"
          checked={autoLocate}
          onChange={handleToggleChange}
        />
        {geoStatus === "locating" && <p className="mt-2 text-xs text-ink-500">Определяем город...</p>}
        {geoStatus === "denied" && !showSettingsHelp && (
          <p className="mt-2 text-xs text-ink-500">
            Доступ к геолокации отклонён — выберите город вручную.
          </p>
        )}
        {geoStatus === "unavailable" && (
          <p className="mt-2 text-xs text-ink-500">
            Не удалось определить местоположение — выберите город вручную.
          </p>
        )}
      </div>

      {showSettingsHelp && (
        <div className="mt-4 rounded-2xl border border-warn-500/30 bg-warn-500/10 p-4">
          <p className="text-sm text-ink-800">
            Чтобы определять город автоматически, разрешите доступ к геолокации в настройках устройства
          </p>
          <p className="mt-2 text-xs text-ink-500">
            Обычно это значок замка или настроек рядом с адресной строкой браузера → «Разрешения сайта» →
            «Местоположение» → «Разрешить», после чего обновите страницу.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="ghost"
              className="sm:flex-1"
              onClick={() => setShowSettingsHelp(false)}
            >
              Отмена
            </Button>
            <Button type="button" className="sm:flex-1" onClick={() => setShowSettingsHelp(false)}>
              Открыть настройки
            </Button>
          </div>
        </div>
      )}

      <div className="mt-5">
        <Input
          placeholder="Поиск города"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Поиск города"
        />
      </div>

      <ul className="mt-3 max-h-72 divide-y divide-ink-100 overflow-y-auto overflow-x-hidden rounded-2xl border border-ink-100 bg-white [&>li:first-child_button]:rounded-t-2xl [&>li:last-child_button]:rounded-b-2xl">
        {filtered.map((city) => (
          <li key={city.id}>
            <button
              type="button"
              onClick={() => setSelectedCity(city.id)}
              className={`flex w-full items-center justify-between px-4 py-3.5 text-left text-base focus-visible:relative focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 ${
                selectedCity === city.id ? "bg-brand-50 font-semibold text-brand-700" : "text-ink-800"
              }`}
            >
              {city.name}
              {selectedCity === city.id && <IconCheck size={18} stroke={2.5} aria-hidden />}
            </button>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-ink-500">Город не найден</li>
        )}
      </ul>

      <form action={selectCityAction} className="mt-4 pb-2">
        <input type="hidden" name="city" value={selectedCity ?? ""} />
        <Button type="submit" disabled={!selectedCity} className="w-full">
          Продолжить
        </Button>
      </form>
    </AuthShell>
  );
}
