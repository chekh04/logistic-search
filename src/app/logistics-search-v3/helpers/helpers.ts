import { RoadTariffsRequest } from '../../../pages/directions-result-v2/models/road-tariffs.interface';
import { AviaTariffsRequest } from '../../../pages/directions-result-v2/models/avia-tariffs-request.interface';
import { convertVolumeToDimensions } from '../components/shipping-selector/components/air-shipping/air-shipping.utils';
import { SeaTariffsRequest } from '../../../pages/directions-result-v2/models/sea-tariffs.interface';
import { ContainerType } from '../../../models/container.type';
import { stripPrefixAndCapitalize } from '../../../../../../core/helpers/strip-prefix-capitilize.helper';

export function buildAviaRequestDto(
  searchParams: { [key: string]: string }
): AviaTariffsRequest {

  const {
    originCityName,
    originCountryCode,
    originPostalCode,
    destinationCityName,
    destinationCountryCode,
    destinationPostalCode,
    plannedShippingDate,
    length,
    width,
    height,
    actualWeight,
    volume
  } = searchParams;

  const hasVolume = !!volume;
  const hasDimensions = length && width && height;

  let dto: AviaTariffsRequest = {
    originCityName,
    originCountryCode,
    originPostalCode,
    destinationCityName,
    destinationCountryCode,
    destinationPostalCode,
    plannedShippingDate,
    actualWeight: Number(actualWeight),
  };

  if (hasVolume) {
    dto = {
      ...dto,
      ...convertVolumeToDimensions(Number(volume))
    }
  }

  if (hasDimensions) {
    dto = {
      ...dto,
      length: Number(length),
      width: Number(width),
      height: Number(height),
    };
  }

  return dto;
}


export function buildRoadRequestDto(searchParams: {[key: string]: string}): RoadTariffsRequest {
  const { countryFromCode, countryToCode, cityToLat, cityToLon, cityFromLat, cityFromLon, truckType, truckLoadType, cargoReadyDate} = searchParams;
  let cityFrom = '';
  let cityTo = '';
  if (searchParams['cityFrom'] && searchParams['cityTo']) {
    cityFrom = stripPrefixAndCapitalize(searchParams['cityFrom'], 'from-');
    cityTo = stripPrefixAndCapitalize(searchParams['cityTo'], 'to-');
  }

  return {
    cityToName: cityTo,
    cityFromName: cityFrom,
    countryFromCode,
    cityFromCoordinates: {
      latitude: cityFromLat,
      longitude: cityFromLon,
    },
    countryToCode,
    cityToCoordinates: {
      latitude: cityToLat,
      longitude: cityToLon,
    },
    truckType,
    truckLoadType: truckLoadType?.toUpperCase(),
    cargoReadyDate
  };
}
