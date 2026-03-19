import { LoCodeLocationResponse } from '../../services/search-v2/interfaces/search-location.interface';
import { normalizeCity } from './normalize-city';

export function pickBestLocation(
  locations: LoCodeLocationResponse[],
  city: string
): LoCodeLocationResponse | undefined {
  if (!locations?.length) return undefined;
  const target = normalizeCity(city);
  return (
    locations.find((l) => normalizeCity(l.name) === target) ??
    locations.find((l) => normalizeCity(l.name).includes(target)) ??
    locations.find((l) => l.locationTypes?.includes('PORT')) ??
    locations[0]
  );
}
