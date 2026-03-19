import { MeasurementUnit, WeightUnit } from "../../models/container-type-select.models";
import { MeasurementOption } from "../ui-input-selector/ui-input-selector.component";

export const MEASUREMENTS_LIST: MeasurementOption[] = [
  {
    value: MeasurementUnit.Centimeters,
    viewValue: MeasurementUnit.Centimeters,
  },
  {
    value: MeasurementUnit.CubicMeters,
    viewValue: MeasurementUnit.CubicMeters,
  },
];

export const WEIGHTS_LIST: MeasurementOption[] = [
  { value: WeightUnit.Kilograms, viewValue: WeightUnit.Kilograms },
  { value: WeightUnit.MetricTons, viewValue: WeightUnit.MetricTons },
];
