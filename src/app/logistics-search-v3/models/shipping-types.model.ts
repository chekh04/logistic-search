import { FormControl } from '@angular/forms';

export interface ShippingTypeSeaRequest {
  locationFrom: string;
  locationTo: string;
  containerType: string;
  cargoReadyDate: string;
}

export interface ShippingTypeAviaRequest {
  originCityName: string;
  originCountryCode: string;
  originPostalCode: string;
  destinationCityName: string;
  destinationCountryCode: string;
  destinationPostalCode: string;
  plannedShippingDate: string;
  length: number;
  width: number;
  height: number;
  actualWeight: number;
}

export interface ShippingTypeRoadRequest {
  countryFromCode: string;
  cityFromCoordinates: {
    latitude: string;
    longitude: string;
  };
  countryToCode: string;
  cityToCoordinates: {
    latitude: string;
    longitude: string;
  };
  truckType: number;
  truckLoadType: number;
  cargoReadyDate: string;
}

export interface ShippingTypeAviaResponse {
  price: number;
  priceWithDiscount: number;
  priceCurrency: string;
  estimatedDeliveryDate: string;
}

export interface ShippingTypeSeaResponse {
  price: number;
  currency: string;
  transitDays: number;
  details: any;
}

export interface ShippingTypeRoadResponse {
  price: number;
  validTo: string;
  estimatedDays: number;
}

export interface LoCodeLocationForm {
  id: FormControl<string | null>;
  name: FormControl<string | null>;
  country: FormControl<string | null>;
  location: FormControl<string | null>;
  postcode: FormControl<string | null>;
  latitude: FormControl<string | null>;
  longitude: FormControl<string | null>;
  locationTypes: FormControl<string[] | null>;
}

// {
//   "id": "15369",
//   "country": "CA",
//   "location": "ODE",
//   "name": "Odessa",
//   "postcode": "S0G 3S0"
// },
