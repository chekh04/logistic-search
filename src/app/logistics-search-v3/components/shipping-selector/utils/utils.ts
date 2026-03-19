import { LogisticContainer } from '../../../../models/logistic-container.model';
import { SelectedShippingType } from '../models/selected-shipping-type.models';
import { ShippingTypeEnum } from '../../../types/logistics.types';

export function mapContainersToSelectedShippingTypes(
  containers: LogisticContainer[],
  shippingType: ShippingTypeEnum
): SelectedShippingType[] {
  return containers.map((c): SelectedShippingType => ({
    translate: c.translate,
    name: c.name,
    value: c.value,
    shippingType,
    code: c.code,
  }));
}
