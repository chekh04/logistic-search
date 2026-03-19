import { ShippingTypeEnum } from '../types/logistics.types';
import { SelectedShippingType } from '../components/shipping-selector/models/selected-shipping-type.models';

export const RAILWAY_CONTAINERS: SelectedShippingType[] = [
  {
    name: 'Full Container Load',
    translate: 'CONTAINERS.TRAILER',
    value: 'FULL_CONTAINER_LOAD',
    shippingType: ShippingTypeEnum.RAILWAY,
  },
];
