import { CITIES, type City } from "./cities";

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// Straight-line nearest match against a fixed list of city centers — a
// zero-cost stand-in for a real reverse-geocoding API (Yandex/2GIS/Google),
// good enough while we only cover a handful of KZ cities.
export function nearestCity(lat: number, lng: number): City {
  return CITIES.reduce((best, city) =>
    haversineKm(lat, lng, city.lat, city.lng) < haversineKm(lat, lng, best.lat, best.lng)
      ? city
      : best
  );
}
