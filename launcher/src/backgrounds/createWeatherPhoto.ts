import type { SolarPhase, WeatherPhotoSource, WeatherReading } from "../contracts/status";
import type { WeatherSymbol } from "../shared/weather/conditions";
import { lookupWeather } from "../shared/weather/conditions";

import type { PhotoWindow } from "./createPhotoSlot";
import { createPhotoSlot } from "./createPhotoSlot";

export type WeatherPhotoScene = WeatherSymbol | "night" | "sunset";

export const weatherPhotoUrl = (scene: WeatherPhotoScene) => `assets/weather/${scene}.jpg`;

export const weatherPhotoScene = (reading: WeatherReading | null, phase: SolarPhase): WeatherPhotoScene | null => {
  if (!reading || !Number.isFinite(reading.code) || !phase) {
    return null;
  }
  const { code } = reading;
  if (phase === "night") {
    return phase;
  }
  const known = lookupWeather(code);
  const photo = known && known.symbol;
  if (phase === "sunset" && (photo === "sun" || photo === "partly")) {
    return phase;
  }
  // Photos use one rain scene across the drizzle and rain ranges.
  return photo || (code >= 51 && code <= 67 ? "rain" : "cloud");
};

export const createWeatherPhoto = (weather: WeatherPhotoSource, enabled: () => boolean, browser: PhotoWindow) =>
  createPhotoSlot<WeatherPhotoScene>(
    {
      pick() {
        const reading = weather.currentReading();
        return weatherPhotoScene(reading, weather.solarPhase(reading, browser.Date.now()));
      },
      url: weatherPhotoUrl,
      subscribe: (listener) => weather.subscribe(listener),
    },
    enabled,
    browser,
  );
