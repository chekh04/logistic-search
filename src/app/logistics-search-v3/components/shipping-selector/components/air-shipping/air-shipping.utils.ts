import { DimensionsValue } from '../../models/container-type-select.models';

const CM3_TO_M3 = 1_000_000;

export const round = (value: number): number => Math.round(value * 100) / 100;

export const roundVolume = (value: number): number => Math.round(value * 1_000_000) / 1_000_000;

export const convertVolumeToDimensions = (volumeInM3: number): DimensionsValue => {
  const volumeInCm3 = volumeInM3 * CM3_TO_M3;
  const side = Math.cbrt(volumeInCm3);
  const rounded = round(side);

  return {
    length: rounded,
    width: rounded,
    height: rounded,
  };
};

export const volumeFromDimensions = (dimensions: DimensionsValue): number | null => {
  if (!dimensions.length || !dimensions.width || !dimensions.height) {
    return null;
  }

  const volumeInCm3 = dimensions.length * dimensions.width * dimensions.height;
  const volumeInM3 = volumeInCm3 / CM3_TO_M3;

  return roundVolume(volumeInM3);
};

export const dimensionsFromVolume = (volume: number | null): DimensionsValue | null => {
  if (!volume || volume <= 0) {
    return null;
  }

  return convertVolumeToDimensions(volume);
};
