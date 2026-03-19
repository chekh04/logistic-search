export type LocationType = 'PORT' | 'AIRPORT' | 'CITY';

export interface LoCodeLocationResponse {
  id: string;
  country: string;
  location: string;
  name: string;
  postcode: string;
  latitude: string;
  longitude: string;
  locationTypes: LocationType[];
  countryName?: string;
  selectedLocationType?: LocationType;
}

export interface FreightCalculatorLocation extends LoCodeLocationResponse {
  countryName?: string;
  selectedLocationType?: LocationType;
}
