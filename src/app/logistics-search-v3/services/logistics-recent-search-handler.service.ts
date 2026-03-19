import { Injectable, QueryList } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { RecentSearchItem } from '../types/recent-search-item.interface';
import { ShippingTypeEnum } from '../types/logistics.types';
import { LoCodeLocationResponse } from '../../services/search-v2/interfaces/search-location.interface';
import { LogisticsPortInputV2Component } from '../components/logistics-port-input-v2/logistics-port-input-v2.component';
import { ShippingSelectorComponent } from '../components/shipping-selector/shipping-selector.component';
import { SelectedShippingType } from '../components/shipping-selector/models/selected-shipping-type.models';
import { TRUCK_TYPES } from '../data/truck-types.data';
import { RAILWAY_CONTAINERS } from '../data/railway-containers.data';
import { volumeFromDimensions } from '../components/shipping-selector/components/air-shipping/air-shipping.utils';

export interface RecentSearchHandlerContext {
  searchForm: FormGroup;
  portInputV2Components: QueryList<LogisticsPortInputV2Component>;
  shippingSelectorComponent: ShippingSelectorComponent;
  containers: SelectedShippingType[];
}

export interface RecentSearchResult {
  portFromData: LoCodeLocationResponse;
  portToData: LoCodeLocationResponse;
}
@Injectable({ providedIn: 'root' })
export class LogisticsRecentSearchHandlerService {

  applyRecentSearch(
    item: RecentSearchItem | null,
    context: RecentSearchHandlerContext
  ): RecentSearchResult | null {
    if (!item) return null;

    const shippingType = item.shippingType ?? ShippingTypeEnum.SEA;

    this.fillLocations(context.searchForm, item);
    this.setDate(context.searchForm, item.date);
    this.setShippingType(context.searchForm, shippingType);
    this.fillShippingForm(context.searchForm, item, shippingType);

    this.syncPortInputs(context.portInputV2Components, item);
    this.syncShippingSelector(context, shippingType, item);

    return this.buildResult(item);
  }

  // ---------------------------
  // Form helpers
  // ---------------------------

  private fillLocations(form: FormGroup, item: RecentSearchItem): void {
    this.patchPlace(form, 'placeFrom', item.placeFrom);
    this.patchPlace(form, 'placeTo', item.placeTo);
  }

  private patchPlace(
    form: FormGroup,
    control: 'placeFrom' | 'placeTo',
    place?: LoCodeLocationResponse
  ): void {
    const group = form.get(control) as FormGroup | null;
    if (!group || !place) return;

    group.patchValue({
      id: place.id ?? null,
      name: place.name ?? null,
      country: place.country ?? null,
      location: place.location ?? null,
      postcode: place.postcode ?? null,
      latitude: place.latitude ?? null,
      longitude: place.longitude ?? null,
      locationTypes: place.locationTypes ?? this.normalizeLocationType(place),
    }, { emitEvent: false });
  }

  private normalizeLocationType(
    place: LoCodeLocationResponse
  ): string[] | null {
    return place.selectedLocationType
      ? [place.selectedLocationType]
      : null;
  }

  private setDate(form: FormGroup, date?: string): void {
    form.get('date')?.setValue(date ? new Date(date) : new Date());
  }

  private setShippingType(form: FormGroup, type: ShippingTypeEnum): void {
    form.get('shippingType')?.setValue(type);
  }

  private fillShippingForm(
    form: FormGroup,
    item: RecentSearchItem,
    type: ShippingTypeEnum
  ): void {
    const shippingGroup = form.get('shipping') as FormGroup | null;
    const savedData = item.shipping?.[type];

    if (!shippingGroup || !savedData) return;

    shippingGroup.get(type)?.patchValue(savedData, { emitEvent: false });
  }

  // ---------------------------
  // UI sync
  // ---------------------------

  private syncPortInputs(
    inputs: QueryList<LogisticsPortInputV2Component>,
    item: RecentSearchItem
  ): void {
    setTimeout(() => {
      const [from, to] = inputs.toArray();

      if (from && item.placeFrom) {
        this.updatePortInput(from, item.placeFrom);
      }

      if (to && item.placeTo) {
        this.updatePortInput(to, item.placeTo);
      }
    });
  }

  // SYNC PORT INPUTS flag icon and location type
  private updatePortInput(
    component: LogisticsPortInputV2Component,
    port: LoCodeLocationResponse
  ): void {
    component.selectedPortName = port.name;
    component.selectedCountryCode = port.country;
    component.selectedLocationType.set(
      port.selectedLocationType ?? port.locationTypes?.[0] ?? null
    );
    component['changeDetectionRef'].markForCheck();
  }


  // SYNC SHIPPING SELECTOR Mat menu component
  private syncShippingSelector(
    context: RecentSearchHandlerContext,
    type: ShippingTypeEnum,
    item: RecentSearchItem
  ): void {
    const data = item.shipping?.[type];
    
    if (!context.shippingSelectorComponent || !data) return;

    setTimeout(() => {
      const value = this.resolveSelectorValue(
        type,
        data,
        context.containers
      );

      if (value) {
        context.shippingSelectorComponent.shippingSelectorValue = value;
        context.shippingSelectorComponent.cdr.markForCheck();
      }
    });
  }

  // SYNC SHIPPING SELECTOR VIEW VALUE
  private resolveSelectorValue(
    type: ShippingTypeEnum,
    data: any,
    containers: SelectedShippingType[]
  ): SelectedShippingType | Partial<SelectedShippingType> | null {
    switch (type) {
      case ShippingTypeEnum.SEA:
        return data.containerType || containers[0];

      case ShippingTypeEnum.AIR:
        return this.setShippingSelectorAir(data);

      case ShippingTypeEnum.ROAD:
        return this.setShippingSelectorRoad(data);

      case ShippingTypeEnum.RAILWAY:
        return this.setShippingSelectorRailway(data);

      default:
        return null;
    }
  }

  private setShippingSelectorAir(data: any) {
    const weight = data?.weight ?? 0;
    const volume = data?.volume ?? volumeFromDimensions(data?.dimensions) ?? 0;

    if (weight === 0 && volume === 0) {
      return null;
    }

    return {
      value: `${weight}kg/${volume}m³`,
      shippingType: ShippingTypeEnum.AIR,
    };
  }

  private setShippingSelectorRoad(data: {
    truckType?: string;
    truckLoadType?: { name?: string };
  }) {
    const truck = this.getTruckViewValue(data.truckType);

    if (!truck) return null;

    return {
      value: truck,
      shippingType: ShippingTypeEnum.ROAD,
    };
  }

  private setShippingSelectorRailway(data: { containerType?: SelectedShippingType }): SelectedShippingType | null {
    if (!data.containerType) {
      return RAILWAY_CONTAINERS[0] ?? null;
    }

    return data.containerType;
  }

  private getTruckViewValue(type?: string): string | undefined {
    return TRUCK_TYPES.find(t => t.value === type)?.viewValue ?? type;
  }

  // ---------------------------
  // Result
  // ---------------------------

  private buildResult(item: RecentSearchItem): RecentSearchResult {
    return {
      portFromData: item.placeFrom as LoCodeLocationResponse,
      portToData: item.placeTo as LoCodeLocationResponse,
    };
  }
}
