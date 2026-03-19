import { Component, OnDestroy, signal, inject, ChangeDetectorRef, OnInit, DestroyRef } from '@angular/core';
import { LogisticsPortInputV2Component } from './components/logistics-port-input-v2/logistics-port-input-v2.component';
import {
  Input,
  Output,
  EventEmitter,
  ViewChild,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { combineLatest, forkJoin, of } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap, map, catchError } from 'rxjs/operators';
import { SearchV2Service } from '../services/search-v2/search-v2.service';
import { getCode, getName } from 'country-list';
import { B2bDatepickerComponent, IconPosition } from '../shared/components/b2b-datepicker/b2b-datepicker.component';
import { B2bDatepickerModule } from '../shared/components/b2b-datepicker/b2b-datepicker.module';
import { LogisticSearchForm } from '../models/logistic-search/logistic-search-form.model';
import { SharedLogisticService } from '../services/shared-logistic.service';
import { ClientLogisticService } from '../services/client-logistic.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { MixpanelService } from '../services/mixpanel.service';
import { UNLOGGED_USER_LIMIT_SET } from '../core/constants/unlogged-user-limit';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { ReactiveFormsModule } from '@angular/forms';
import { ShippingSelectorComponent } from './components/shipping-selector/shipping-selector.component';
import { B2bSvgIconComponent } from '../shared/components/svg-icon/b2b-svg-icon.component';
import { Theme } from '../ui/enum/theme.enum';
import { NgxInputVersionEnum } from '../shared/enum/ngx-input-version.enum';
import { LogisticsRecentlySearchService } from './services/logistics-recently-search.service';
import { LogisticsRecentSearchHandlerService } from './services/logistics-recent-search-handler.service';
import {
  LoCodeLocationResponse,
  FreightCalculatorLocation,
  LocationType,
} from '../services/search-v2/interfaces/search-location.interface';
import { LoCodeLocationForm } from './models/shipping-types.model';
import { ShippingTypeEnum } from './types/logistics.types';
import { mapContainersToSelectedShippingTypes } from './components/shipping-selector/utils/utils';
import { SelectedShippingType } from './components/shipping-selector/models/selected-shipping-type.models';
import { AirCargoFormService } from './services/air-cargo-form.service';
import { TRUCK_LOAD_OPTIONS } from './data/truck-load.data';
import { TRUCK_TYPES } from './data/truck-types.data';
import { LoaderBarComponent } from './components/loader-bar/loader-bar.component';
import { RAILWAY_CONTAINERS } from './data/railway-containers.data';
import { RecentSearchItem } from './types/recent-search-item.interface';
import { mapRecentSearchPlace } from './helpers/recently-search.utils';
import { LogisticSearchPopoverComponent } from './components/logistic-search-popover/logistic-search-popover.component';
import { DirectionsService } from '../services/directions.service';
import { stripPrefixAndCapitalize } from '../core/helpers/strip-prefix-capitalize.helper';
import { pickBestLocation } from '../core/utils/pick-best-location';
import { MatDialog } from '@angular/material/dialog';
import { DailySearchLimitModalComponent } from './components/daily-search-limit-modal/daily-search-limit-modal.component';
import { DailySearchLimitService } from './services/daily-search-limit.service';
import { TranslatePipe } from '../core/pipes/translate.pipe';
@Component({
  selector: 'b2b-logistics-search-v3',
  standalone: true,
  imports: [
    B2bDatepickerModule,
    BsDropdownModule,
    ReactiveFormsModule,
    TranslatePipe,
    LogisticsPortInputV2Component,
    ShippingSelectorComponent,
    B2bSvgIconComponent,
    LoaderBarComponent,
    LogisticSearchPopoverComponent
  ],
  templateUrl: './logistics-search-v3.component.html',
  styleUrls: ['./logistics-search-v3.component.scss'],
})
export class LogisticsSearchV3Component implements OnInit, OnDestroy {
  @Input() isLoading: boolean = false;

  @Input() slimStyle: boolean = false;

  @Input() animationDuration: number = 12;

  @Output() onLogisticsSearch: EventEmitter<LogisticSearchForm> =
    new EventEmitter<LogisticSearchForm>();

  @ViewChild(B2bDatepickerComponent)
  datepickerComponent: B2bDatepickerComponent;

  @ViewChildren(LogisticsPortInputV2Component)
  portInputV2Components: QueryList<LogisticsPortInputV2Component>;

  @ViewChild(ShippingSelectorComponent)
  shippingSelectorComponent: ShippingSelectorComponent;


  private logisticSharedService = inject(SharedLogisticService);
  private clientLogisticsService = inject(ClientLogisticService);
  private mixpanelService = inject(MixpanelService);
  private logisticsRecentlySearchService = inject(LogisticsRecentlySearchService);
  private recentSearchHandler = inject(LogisticsRecentSearchHandlerService);
  private cdr = inject(ChangeDetectorRef);
  private activatedRoute = inject(ActivatedRoute);
  private searchV2Service = inject(SearchV2Service);
  private directionsService = inject(DirectionsService);
  private destroyRef = inject(DestroyRef);
  private dailySearchLimitService = inject(DailySearchLimitService);
  private dialog = inject(MatDialog);

  private airCargoFormService = inject(AirCargoFormService);

  public iconPosition: Partial<IconPosition> = {top: '1rem'};
  public searchForm: FormGroup;
  public seaShippingForm: FormGroup;
  public airShippingForm: FormGroup;
  public roadShippingForm: FormGroup;
  public railwayShippingForm: FormGroup;
  private activeShippingType: ShippingTypeEnum = ShippingTypeEnum.SEA;

  public containers: SelectedShippingType[] = [];

  public THEME = Theme;
  public NgxInputVersionEnum = NgxInputVersionEnum;

  public today = new Date();
  public maxDate = new Date(this.today.setDate(this.today.getDate() + 60));

  public portFromData: FreightCalculatorLocation = null;
  public portToData: FreightCalculatorLocation = null;
  public portFromLocationType = signal<LocationType | null>(null);

  public isFromActive: boolean = false;

  public ngOnInit() {
    this.initForm();
    this.restoreDateFromService();
    this.initRouteParamsListener();
  }

  private restoreDateFromService(): void {
    // Check if we're on a SEA search results page and restore the date
    const paramMap = this.activatedRoute.snapshot.paramMap;
    const hasCityParams = paramMap.has('from-country') && paramMap.has('from-city') &&
                          paramMap.has('to-country') && paramMap.has('to-city');

    if (hasCityParams) {
      const searchDate = this.directionsService.getSearchDate();
      if (searchDate) {
        this.searchForm.get('date').setValue(new Date(searchDate), { emitEvent: false });
      }
    }
  }

  private initRouteParamsListener(): void {
    combineLatest([
      this.activatedRoute.paramMap,
      this.activatedRoute.queryParams
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([paramMap, queryParams]) => {
        const shippingType = queryParams['shippingType'];
        const ACCEPTED_TYPES = Object.values(ShippingTypeEnum);
        if (paramMap.has('from-country') && paramMap.has('from-city') &&
            paramMap.has('to-country') && paramMap.has('to-city')) {
          this.restoreFormFromRouteParams(paramMap, queryParams);
        }
        else if (shippingType && ACCEPTED_TYPES.includes(shippingType)) {
          this.restoreFormFromQueryParams(queryParams);
        }
      });
  }

  private restoreFormFromRouteParams(paramMap: any, queryParams: any = {}): void {
    const countryFrom = stripPrefixAndCapitalize(paramMap.get('from-country'), 'from-');
    const cityFrom = stripPrefixAndCapitalize(paramMap.get('from-city'), 'from-');
    const countryTo = stripPrefixAndCapitalize(paramMap.get('to-country'), 'to-');
    const cityTo = stripPrefixAndCapitalize(paramMap.get('to-city'), 'to-');

    if (!countryFrom || !cityFrom || !countryTo || !cityTo) return;

    const countryFromCode = getCode(countryFrom);
    const countryToCode = getCode(countryTo);
    if (!countryFromCode || !countryToCode) return;

    this.searchForm.get('shippingType').setValue(ShippingTypeEnum.SEA);
    this.setActiveShippingForm(ShippingTypeEnum.SEA);

    if (queryParams['date']) {
      this.searchForm.get('date').setValue(new Date(queryParams['date']), { emitEvent: false });
      this.directionsService.updateSearchDate(queryParams['date']);
    } else {
      const searchDate = this.directionsService.getSearchDate();
      if (searchDate) {
        this.searchForm.get('date').setValue(new Date(searchDate), { emitEvent: false });
      }
    }

    if (queryParams['containerType']) {
      this.directionsService.updateSearchContainerType(queryParams['containerType']);
      this.restoreSubShippingForm(ShippingTypeEnum.SEA, queryParams);
    }

    forkJoin({
      fromLocations: this.searchV2Service.searchLocations({
        query: cityFrom,
        filters: { country: countryFromCode }
      }),
      toLocations: this.searchV2Service.searchLocations({
        query: cityTo,
        filters: { country: countryToCode }
      })
    }).pipe(
      map((result) => {
        const fromLocations = result['fromLocations'];
        const toLocations = result['toLocations'];
        const locationFrom = pickBestLocation(fromLocations, cityFrom);
        const locationTo = pickBestLocation(toLocations, cityTo);
        return { locationFrom, locationTo };
      }),
      catchError(() => {
        return of({ locationFrom: null, locationTo: null });
      })
    ).subscribe((result) => {
      const locationFrom = result['locationFrom'];
      const locationTo = result['locationTo'];
      if (locationFrom) {
        this.populateLocationForm('placeFrom', locationFrom, countryFrom, cityFrom);
        this.portFromData = { ...locationFrom, countryName: getName(locationFrom.country) };
        this.updatePortFromLocationType(this.portFromData);
        this.updatePortInputComponent('placeFrom', locationFrom, cityFrom);
      } else {
        this.getGroup('placeFrom').patchValue({
          name: cityFrom,
          country: countryFromCode,
        }, { emitEvent: false });
        this.updatePortInputComponentFallback('placeFrom', countryFromCode, cityFrom);
      }
      if (locationTo) {
        this.populateLocationForm('placeTo', locationTo, countryTo, cityTo);
        this.portToData = { ...locationTo, countryName: getName(locationTo.country) };
        this.updatePortInputComponent('placeTo', locationTo, cityTo);
      } else {
        this.getGroup('placeTo').patchValue({
          name: cityTo,
          country: countryToCode,
        }, { emitEvent: false });
        this.updatePortInputComponentFallback('placeTo', countryToCode, cityTo);
      }
      this.cdr.markForCheck();
    });
  }

  private restoreFormFromQueryParams(queryParams: any): void {
    const shippingType = queryParams['shippingType'] as ShippingTypeEnum;
    if (!shippingType) return;

    this.searchForm.get('shippingType').setValue(shippingType);
    this.setActiveShippingForm(shippingType);

    const date = queryParams['cargoReadyDate'] || queryParams['plannedShippingDate'];
    if (date) {
      this.searchForm.get('date').setValue(new Date(date), { emitEvent: false });
    }

    this.restoreSubShippingForm(shippingType, queryParams);

    const cityFrom = queryParams['cityFrom'] ? stripPrefixAndCapitalize(queryParams['cityFrom'], 'from-') : queryParams['originCityName'];
    const cityTo = queryParams['cityTo'] ? stripPrefixAndCapitalize(queryParams['cityTo'], 'to-') : queryParams['destinationCityName'];
    const countryFromCode = queryParams['countryFromCode'] || queryParams['originCountryCode'];
    const countryToCode = queryParams['countryToCode'] || queryParams['destinationCountryCode'];

    if (!cityFrom || !cityTo || !countryFromCode || !countryToCode) return;

    forkJoin({
      fromLocations: this.searchV2Service.searchLocations({
        query: cityFrom,
        filters: { country: countryFromCode }
      }),
      toLocations: this.searchV2Service.searchLocations({
        query: cityTo,
        filters: { country: countryToCode }
      })
    }).pipe(
      map(({ fromLocations, toLocations }) => {
        const locationFrom = pickBestLocation(fromLocations, cityFrom);
        const locationTo = pickBestLocation(toLocations, cityTo);
        return { locationFrom, locationTo };
      })
    ).subscribe(({ locationFrom, locationTo }) => {
      if (locationFrom) {
        this.populateLocationForm('placeFrom', locationFrom, getName(countryFromCode), cityFrom);
        this.portFromData = { ...locationFrom, countryName: getName(locationFrom.country) };
        this.updatePortFromLocationType(this.portFromData);
        this.updatePortInputComponent('placeFrom', locationFrom, cityFrom);
      }
      if (locationTo) {
        this.populateLocationForm('placeTo', locationTo, getName(countryToCode), cityTo);
        this.portToData = { ...locationTo, countryName: getName(locationTo.country) };
        this.updatePortInputComponent('placeTo', locationTo, cityTo);
      }
      this.cdr.markForCheck();
    });
  }

  private restoreSubShippingForm(type: ShippingTypeEnum, queryParams: any): void {
    const subForm = (this.searchForm.get('shipping') as FormGroup).get(type);
    if (!subForm) return;

    switch (type) {
      case ShippingTypeEnum.ROAD:
        const truckLoadType = TRUCK_LOAD_OPTIONS.find(opt => opt.value === queryParams['truckLoadType']) || TRUCK_LOAD_OPTIONS[0];
        subForm.patchValue({
          truckType: queryParams['truckType'],
          truckLoadType
        }, { emitEvent: false });
        break;
      case ShippingTypeEnum.AIR:
        const hasVolume = !!queryParams['volume'];
        subForm.patchValue({
          weight: queryParams['actualWeight'],
          volume: queryParams['volume'],
          dimensions: {
            length: queryParams['length'],
            width: queryParams['width'],
            height: queryParams['height']
          },
          measurementUnit: hasVolume ? 'm³' : 'cm'
        }, { emitEvent: false });
        break;
      case ShippingTypeEnum.SEA:
        const container = this.containers.find(c => c.code === queryParams['containerType'] || c.value === queryParams['containerType']);
        if (container) {
          subForm.patchValue({ containerType: container }, { emitEvent: false });
        }
        break;
      case ShippingTypeEnum.RAILWAY:
        const railwayContainer = RAILWAY_CONTAINERS.find(c => c.code === queryParams['containerType'] || c.value === queryParams['containerType']) || RAILWAY_CONTAINERS[0];
        subForm.patchValue({ containerType: railwayContainer }, { emitEvent: false });
        break;
    }
  }

  private populateLocationForm(
    formGroupName: 'placeFrom' | 'placeTo',
    location: LoCodeLocationResponse,
    countryName: string,
    cityName: string
  ): void {
    const group = this.getGroup(formGroupName);
    group.patchValue({
      id: location.location,
      name: cityName,
      country: location.country,
      location: location.location,
      postcode: location.postcode || '',
      latitude: location.latitude || '',
      longitude: location.longitude || '',
      locationTypes: location.locationTypes || [],
    }, { emitEvent: false });
  }

  private updatePortInputComponent(
    formGroupName: 'placeFrom' | 'placeTo',
    location: LoCodeLocationResponse,
    cityName: string
  ): void {
    setTimeout(() => {
      const portInputs = this.portInputV2Components.toArray();
      const targetInput = formGroupName === 'placeFrom' ? portInputs[0] : portInputs[1];

      if (targetInput) {
        targetInput.selectedPortName = cityName;
        targetInput.selectedCountryCode = location.country;
        targetInput.selectedLocationType.set(
          location.selectedLocationType ?? location.locationTypes?.[0] ?? null
        );
        targetInput['changeDetectionRef'].markForCheck();
      }
    });
  }

  private updatePortInputComponentFallback(
    formGroupName: 'placeFrom' | 'placeTo',
    countryCode: string,
    cityName: string
  ): void {
    setTimeout(() => {
      const portInputs = this.portInputV2Components.toArray();
      const targetInput = formGroupName === 'placeFrom' ? portInputs[0] : portInputs[1];

      if (targetInput) {
        targetInput.selectedPortName = cityName;
        targetInput.selectedCountryCode = countryCode;
        targetInput['changeDetectionRef'].markForCheck();
      }
    });
  }


  public ngOnDestroy(): void {
  }

  private initForm(): void {
    this.initSeaShippingForm();
    this.initAirShippingForm();
    this.initRoadShippingForm();
    this.initRailwayShippingForm();

    this.searchForm = new FormGroup({
      placeFrom: this.buildLocationGroup(),
      placeTo: this.buildLocationGroup(),
      date: new FormControl(new Date(), { validators: [Validators.required] }),
      shippingType: new FormControl<ShippingTypeEnum>(ShippingTypeEnum.SEA, {
        nonNullable: true,
        validators: [Validators.required],
      }),
      shipping: new FormGroup({
        [ShippingTypeEnum.SEA]: this.seaShippingForm,
        [ShippingTypeEnum.AIR]: this.airShippingForm,
        [ShippingTypeEnum.ROAD]: this.roadShippingForm,
        [ShippingTypeEnum.RAILWAY]: this.railwayShippingForm,
      }),
    });

    this.initShippingTypeTogglingListener();

  }

  private initShippingTypeTogglingListener(): void {
    const shippingTypeControl = this.searchForm.get('shippingType');
    this.setActiveShippingForm(shippingTypeControl?.value || ShippingTypeEnum.SEA);

    shippingTypeControl?.valueChanges
      .subscribe(type => this.setActiveShippingForm(type as ShippingTypeEnum));
  }

  private buildLocationGroup(): FormGroup<LoCodeLocationForm> {
    return new FormGroup<LoCodeLocationForm>({
      id: new FormControl<string>(null, { validators: [Validators.required] }),
      name: new FormControl<string>(null, { validators: [Validators.required] }),
      country: new FormControl<string>(null, { validators: [Validators.required] }),
      location: new FormControl<string>(null, { validators: [Validators.required] }),
      postcode: new FormControl<string>(null, { validators: [Validators.required] }),
      latitude: new FormControl<string>(null, { validators: [] }),
      longitude: new FormControl<string>(null, { validators: [] }),
      locationTypes: new FormControl<string[]>(null, { validators: [Validators.required] }),
    });
  }

  private initSeaShippingForm(): void {
    this.containers = mapContainersToSelectedShippingTypes(
      this.logisticSharedService.containersSource,
      ShippingTypeEnum.SEA
    );

    const defaultSeaContainer = this.containers[0] || null;

    this.seaShippingForm = new FormGroup({
      containerType: new FormControl<SelectedShippingType | null>(defaultSeaContainer, { validators: [Validators.required] }),
    });
  }


  private initAirShippingForm(): void {
    this.airCargoFormService.reset();

    this.airShippingForm = this.airCargoFormService.form;
  }

  private initRoadShippingForm(): void {
    const defaultRoadLoad = TRUCK_LOAD_OPTIONS[0];
    const defaultTruckType = TRUCK_TYPES[0];

    this.roadShippingForm = new FormGroup({
      truckLoadType: new FormControl(defaultRoadLoad, {
        validators: [Validators.required],
      }),
      truckType: new FormControl<string | null>(defaultTruckType.value, {
        validators: [Validators.required],
      }),
    });
  }

  private initRailwayShippingForm(): void {
    this.railwayShippingForm = new FormGroup({
      containerType: new FormControl<SelectedShippingType>(null, { validators: [Validators.required] }),
    });
  }

  public swapDirections(): void {
    const fromValue = this.searchForm.get('placeFrom').value;
    const fromData = this.portFromData;
    const toValue = this.searchForm.get('placeTo').value;
    const toData = this.portToData;

    if (fromData) {
      this.portToData = fromData;
    }

    if (toData) {
      this.portFromData = toData;
    }
    this.updatePortFromLocationType(this.portFromData as LoCodeLocationResponse);

    this.searchForm.get('placeFrom').get('name').setValue(toValue.name);
    this.searchForm.get('placeFrom').get('country').setValue(toValue.country);
    this.searchForm.get('placeFrom').get('location').setValue(toValue.location);
    this.searchForm.get('placeFrom').get('postcode').setValue(toValue.postcode);
    this.searchForm.get('placeFrom').get('latitude').setValue(toValue.latitude);
    this.searchForm.get('placeFrom').get('longitude').setValue(toValue.longitude);
    this.searchForm.get('placeFrom').get('locationTypes').setValue(toValue.locationTypes);
    this.searchForm.get('placeTo').get('name').setValue(fromValue.name);
    this.searchForm.get('placeTo').get('country').setValue(fromValue.country);
    this.searchForm.get('placeTo').get('location').setValue(fromValue.location);
    this.searchForm.get('placeTo').get('postcode').setValue(fromValue.postcode);
    this.searchForm.get('placeTo').get('latitude').setValue(fromValue.latitude);
    this.searchForm.get('placeTo').get('longitude').setValue(fromValue.longitude);
    this.searchForm.get('placeTo').get('locationTypes').setValue(fromValue.locationTypes);


    // Update id in next tick (once name is updated, id deleted automatically in b2b-logistics-port-input)
    setTimeout(() => {
      this.searchForm.get('placeFrom').get('id').setValue(toValue.id);
      this.searchForm.get('placeTo').get('id').setValue(fromValue.id);
    });
  }

  public onSearchSubmit(): void {
    if (this.searchForm.invalid) {
      this.markFormAsTouched();
      return;
    }

    if (!this.dailySearchLimitService.trackSearch()) {
      return;
    }


    const formData = this.buildFormData();


    this.trackSearchEvent();
    this.updateUserSearchCount();
    this.saveRecentSearch(formData);
    this.logisticSharedService.onLogisticSearchV3(formData);
  }

  private markFormAsTouched(): void {
    this.searchForm.markAllAsTouched();
    this.markAllControlsAsTouched();
  }

  private buildFormData(): any {
    const formData = { ...this.searchForm.value };

    formData.placeFrom = this.mapPlace(formData.placeFrom, this.portFromData);
    formData.placeTo = this.mapPlace(formData.placeTo, this.portToData);

    return formData;
  }

  private mapPlace(place: any, portData: any): any {
    if (!portData) return place;
    return {
      ...place,
      name: portData.name ?? place?.name,
      countryName:
        portData.country?.name ?? portData.countryName ?? place?.countryName,
    };
  }

  private trackSearchEvent(): void {
    this.mixpanelService.track(
      'Logistic browse count',
      this.generateTackProperties()
    );
  }

  private updateUserSearchCount(): void {
    UNLOGGED_USER_LIMIT_SET
      ? this.clientLogisticsService.incrementSearchCount()
      : this.clientLogisticsService.clearSearchCount();
  }

  private saveRecentSearch(formData: any): void {
    try {
      const shippingType = formData.shippingType;
      const activeShippingData = formData.shipping?.[shippingType];

      this.logisticsRecentlySearchService.addRecentSearch({
        placeFrom: mapRecentSearchPlace(
          formData.placeFrom,
          this.portFromData?.selectedLocationType
        ),
        placeTo: mapRecentSearchPlace(
          formData.placeTo,
          this.portToData?.selectedLocationType
        ),
        date: formData.date ? this.formatDate(formData.date) : null,
        shipping: {
          [shippingType]: activeShippingData
        },
        shippingType: shippingType,
      });
    } catch (error) {
      console.error('Failed to save recent search:', error);
    }
  }

  private formatDate(date: any): string {
    return new Date(date).toISOString().slice(0, 10);
  }

  public portFromSelected(port: FreightCalculatorLocation): void {
    this.portFromData = port;

    this.updatePortFromLocationType(this.portFromData);
  }

  public portToSelected(port: FreightCalculatorLocation): void {
    this.portToData = port;
  }

  public onFromFocus(): void {
    const fromName = (this.searchForm.get('placeFrom') as FormGroup)?.get(
      'name'
    )?.value;
    const normalized = (fromName ?? '').toString().trim();
    this.logisticsRecentlySearchService.onFocus();
    if (!normalized) {
      this.isFromActive = true;
    } else {
      this.isFromActive = false;
      this.logisticsRecentlySearchService.closePopover();
    }
  }

  public onFromFocusOut(): void {
    this.isFromActive = false;
    this.logisticsRecentlySearchService.onFocusOut();
  }

  public onFromInputStarted(): void {
    this.logisticsRecentlySearchService.closePopover();
  }

  public onFromInputCleared(): void {
    this.portFromData = null;
    this.updatePortFromLocationType(this.portFromData as LoCodeLocationResponse);

    if (this.logisticsRecentlySearchService.inputFocused()) {
      this.isFromActive = true;
      this.logisticsRecentlySearchService.onFocus();
    }
  }

  public onRecentSelected(item: RecentSearchItem): void {
    if (!item) return;

    const shippingType = item.shippingType ?? ShippingTypeEnum.SEA;

    const result = this.recentSearchHandler.applyRecentSearch(item, {
      searchForm: this.searchForm,
      portInputV2Components: this.portInputV2Components,
      shippingSelectorComponent: this.shippingSelectorComponent,
      containers: this.containers,
    });

    if (result) {
      this.portFromData = result.portFromData;
      this.portToData = result.portToData;
      this.updatePortFromLocationType(this.portFromData as LoCodeLocationResponse);
    }

    this.setActiveShippingForm(shippingType);

    this.logisticsRecentlySearchService.closePopover();
    this.isFromActive = false;

    this.cdr.markForCheck();
  }

  public onClearRecent(): void {
    this.logisticsRecentlySearchService.clearRecentSearches();
  }

  private markAllControlsAsTouched(): void {
    this.portInputV2Components.toArray().forEach((portInput) => {
      portInput.markFormControlsAsTouched();
    });

    this.datepickerComponent.markFormControlsAsTouched();
  }

  private generateNewLogisticsTackProperties(): any {
    return {
      'Transport mode': this.portFromLocationType().toLowerCase(),
      'ORIGIN OF SHIPMENT': this.portFromData.countryName,
      'DESTINATION OF SHIPMENT': this.portToData.countryName,
    };
  }

  private generateTackProperties(): any {
    return this.generateNewLogisticsTackProperties();
  }

  public getGroup(name: string): FormGroup {
    const ctrl = this.searchForm.get(name) as FormGroup;

    if (!ctrl) throw 'Missing Form Group for ' + name;

    return ctrl;
  }

  public getControl(name: string): FormControl {
    const ctrl = this.searchForm.get(name) as FormControl;

    if (!ctrl) throw 'Missing Form Control for ' + name;

    return ctrl;
  }

  private extractLocationType<T extends LoCodeLocationResponse>(
    location: T | null
  ): LocationType | null {
    if (!this.isLoCodeLocation(location)) {
      return null;
    }

    return (
      location!.selectedLocationType ??
      location!.locationTypes?.[0] ??
      null
    );
  }

  private isLoCodeLocation(
    location: LoCodeLocationResponse | null
  ): location is LoCodeLocationResponse {
    if (!location) {
      return false;
    }

    return 'locationTypes' in location;
  }

  private updatePortFromLocationType(
    location: LoCodeLocationResponse | null
  ): void {
    this.portFromLocationType.set(this.extractLocationType(location));
  }

  private setActiveShippingForm(type: ShippingTypeEnum): void {
    this.activeShippingType = type;

    this.enableForm(type);
    this.disableOtherForms(type);
  }


  private enableForm(type: ShippingTypeEnum): void {
    const controls = (this.searchForm.get('shipping') as FormGroup).controls;
    controls[type]?.enable({ emitEvent: false });
  }

  private disableOtherForms(activeType: ShippingTypeEnum): void {
    const controls = (this.searchForm.get('shipping') as FormGroup).controls;

    Object.keys(controls).forEach(key => {
      if (key !== activeType) {
        controls[key].disable({ emitEvent: false });
      }
    });
  }
}
