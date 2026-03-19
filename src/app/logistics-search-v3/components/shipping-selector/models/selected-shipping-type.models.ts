import { ShippingTypeEnum } from '../../../types/logistics.types';
import { ContainerType } from '../../../../models/container.type';
export interface SelectedShippingType {
  translate?: string;
  name?: string;
  value: string;
  shippingType: ShippingTypeEnum;
	code?: ContainerType;
}
