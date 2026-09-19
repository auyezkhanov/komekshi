export interface City {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export const CITIES: City[] = [
  { id: "almaty", name: "Алматы", lat: 43.222, lng: 76.8512 },
  { id: "astana", name: "Астана", lat: 51.1605, lng: 71.4704 },
  { id: "karaganda", name: "Караганда", lat: 49.8047, lng: 73.1094 },
  { id: "shymkent", name: "Шымкент", lat: 42.3417, lng: 69.5901 },
  { id: "pavlodar", name: "Павлодар", lat: 52.2873, lng: 76.9674 },
  { id: "aktobe", name: "Актобе", lat: 50.2839, lng: 57.167 },
];

export function getCityById(id: string): City | undefined {
  return CITIES.find((c) => c.id === id);
}
