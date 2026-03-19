import { LogisticContainer } from '../logistic-container.model';

export interface LogisticSearchForm {
  placeFrom: {
    name: string;
    id: string;
    countryName: string;
  };
  placeTo: {
    name: string;
    id: string;
    countryName: string;
  };
  date: Date;
  containerType?: LogisticContainer;
  shippingType?: string;
  shipping?: Record<string, unknown>;
}
