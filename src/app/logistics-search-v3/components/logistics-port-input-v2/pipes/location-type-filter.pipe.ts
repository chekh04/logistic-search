import { Pipe, PipeTransform } from '@angular/core';
import {
  LoCodeLocationResponse,
  LocationType,
} from '../../../../services/search-v2/interfaces/search-location.interface';

@Pipe({
  name: 'logisticsLocationTypeFilter',
  standalone: true,
})
export class LogisticsLocationTypeFilterPipe implements PipeTransform {
  public transform(
    directions: LoCodeLocationResponse[] | null | undefined,
    filterByType: LocationType | null | undefined
  ): LoCodeLocationResponse[] {
    if (!Array.isArray(directions)) {
      return [];
    }

    if (!filterByType) {
      return directions;
    }

    const normalizedFilter = filterByType.toLowerCase();

    return directions.reduce<LoCodeLocationResponse[]>((acc, direction) => {
      const filteredLocationTypes =
        direction.locationTypes?.filter(
          (type) => type?.toLowerCase() === normalizedFilter
        ) ?? [];

      if (!filteredLocationTypes.length) {
        return acc;
      }

      acc.push({
        ...direction,
        locationTypes: filteredLocationTypes,
      });

      return acc;
    }, []);
  }
}

