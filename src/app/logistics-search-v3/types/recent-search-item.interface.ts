import { ShippingTypeEnum } from "./logistics.types";
import { LoCodeLocationResponse } from '../../services/search-v2/interfaces/search-location.interface';

export interface RecentSearchItem {
  placeFrom: LoCodeLocationResponse;
  placeTo: LoCodeLocationResponse;
  date: string;
  shipping: any;
  shippingType: ShippingTypeEnum;
}
