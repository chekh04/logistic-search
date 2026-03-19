import { LocationType } from '../../../services/search-v2/interfaces/search-location.interface';

type IconDefinition = Readonly<{
  src: string;
  cls?: string;
}>;

export const ICON_MAP: Record<LocationType, IconDefinition> = {
  CITY: { src: 'assets/icons/logistic-v2/building.svg' },
  PORT: { src: 'assets/icons/logistic-v2/anchor.svg' },
  AIRPORT: { src: 'assets/images/logistic-v2/icons/plane.svg', cls: 'airport-icon' },
};

export const DEFAULT_ICON: IconDefinition = {
  src: 'assets/icons/logistic-v2/location.svg',
};


export const LOCATION_TRANSLATION_MAP: Record<LocationType, string> = {
  CITY: 'City of',
  PORT: 'Port of',
  AIRPORT: 'Airport of',
} as const;
