import { UiTogglerOption } from '../../../../ui/components/ui-toggler/ui-toggler-option.model';
import { ShippingTypeEnum } from "../../../types/logistics.types";

export const SHIPPING_TYPES_LIST: UiTogglerOption[] = [
  {
    label: 'QUICK_LOGISTICS.SEA',
    value: ShippingTypeEnum.SEA,
    iconPath: 'assets/images/logistic-v2/icons/boat.svg',
  },
  {
    label: 'QUICK_LOGISTICS.AIR',
    value: ShippingTypeEnum.AIR,
    iconPath: 'assets/images/logistic-v2/icons/plane.svg',
  },
  {
    label: 'QUICK_LOGISTICS.ROAD',
    value: ShippingTypeEnum.ROAD,
    iconPath: 'assets/images/logistic-v2/icons/truck.svg',
  },

  {
    label: 'QUICK_LOGISTICS.RAILWAY',
    value: ShippingTypeEnum.RAILWAY,
    iconPath: 'assets/images/logistic-v2/icons/train.svg',
  }
]


export const SHIPPING_TYPE_ICON_MAP: Record<ShippingTypeEnum, string> = {
  [ShippingTypeEnum.SEA]: 'assets/images/logistic-v2/icons/boat.svg',
  [ShippingTypeEnum.AIR]: 'assets/images/logistic-v2/icons/plane.svg',
  [ShippingTypeEnum.ROAD]: 'assets/images/logistic-v2/icons/truck.svg',
  [ShippingTypeEnum.RAILWAY]: 'assets/images/logistic-v2/icons/train.svg',
};
