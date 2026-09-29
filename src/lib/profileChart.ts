import { computeChart, type Chart } from '../astro/chart';
import type { HouseSystem } from '../astro/houses';
import { cityById } from './cities';
import type { Profile } from './store';

export function profileChart(p: Profile, system: HouseSystem): Chart | null {
  const city = cityById(p.cityId);
  if (!city) return null;
  return computeChart({ date: p.date, time: p.time, lat: city.lat, lon: city.lon, tz: city.tz, system });
}
