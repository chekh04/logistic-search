import { Pipe, PipeTransform } from '@angular/core';
import { FreightCalculatorLocation } from '../../../../services/search-v2/interfaces/search-location.interface';

export interface CountryGroup {
  country: string;
  countryName: string;
  locations: FreightCalculatorLocation[];
}

@Pipe({
  name: 'groupByCountry',
  standalone: true,
})
export class GroupByCountryPipe implements PipeTransform {
  public transform(
    directions: FreightCalculatorLocation[] | null | undefined
  ): CountryGroup[] {
    if (!Array.isArray(directions) || directions.length === 0) {
      return [];
    }

    const groupMap = new Map<string, CountryGroup>();

    for (const direction of directions) {
      const countryKey = direction.country || 'unknown';

      if (!groupMap.has(countryKey)) {
        groupMap.set(countryKey, {
          country: direction.country,
          countryName: direction.countryName || direction.country,
          locations: [],
        });
      }

      groupMap.get(countryKey)!.locations.push(direction);
    }

    return Array.from(groupMap.values());
  }
}

