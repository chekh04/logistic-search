export interface RecentSearchPlace {
  id: string | null;
  name: string | null;
  country: string | null;
  location: string | null;
  postcode: string | null;
  latitude: string | null;
  longitude: string | null;
  locationTypes: string[] | null;
  selectedLocationType: string | null;
  countryName?: string | null;
}

export function mapRecentSearchPlace(
  place: any,
  selectedLocationType?: string | null
): RecentSearchPlace {
  const locationTypes =
    place.locationTypes ??
    (selectedLocationType ? [selectedLocationType] : null);

  return {
    id: place.id ?? null,
    name: place.name ?? null,
    country: place.country ?? null,
    location: place.location ?? null,
    postcode: place.postcode ?? null,
    latitude: place.latitude ?? null,
    longitude: place.longitude ?? null,
    locationTypes,
    selectedLocationType: selectedLocationType ?? locationTypes?.[0] ?? null,
    countryName: place.countryName ?? null,
  };
}

