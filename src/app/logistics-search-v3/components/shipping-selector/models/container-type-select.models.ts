export enum MeasurementUnit {
  Centimeters = 'cm',
  Meters = 'm',
  CubicMeters = 'm³',
}

export enum WeightUnit {
  Kilograms = 'kg',
  MetricTons = 'mt',
}

export type DimensionsValue = {
  length: number | null;
  width: number | null;
  height: number | null;
};
