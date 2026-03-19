import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  ViewChild,
  computed,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  debounceTime,
  distinctUntilChanged,
  filter,
  switchMap,
} from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, map, of, tap } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  MatAutocompleteModule,
  MatAutocompleteTrigger,
} from '@angular/material/autocomplete';
import { MatOptionSelectionChange } from '@angular/material/core';
import { componentItemKey } from '../../../core/utils/component-item-key';
import { getCode, getName } from 'country-list';
import { PageLoaderModule } from '../../../core/components/page-loader/page-loader.module';
import { B2bSvgIconComponent } from '../../../shared/components/svg-icon/b2b-svg-icon.component';
import { SearchV2Service } from '../../../services/search-v2/search-v2.service';
import {
  LoCodeLocationResponse,
  FreightCalculatorLocation,
  LocationType,
} from '../../../services/search-v2/interfaces/search-location.interface';
import { FilterByLocationTypePipe } from './pipes/filter-by-location-type.pipe';
import { GroupByCountryPipe } from './pipes/group-by-country.pipe';
import { ICON_MAP, DEFAULT_ICON, LOCATION_TRANSLATION_MAP } from './icon-map';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';

@Component({
  selector: 'b2b-logistics-port-input-v2',
  templateUrl: './logistics-port-input-v2.component.html',
  styleUrls: ['./logistics-port-input-v2.component.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatAutocompleteModule,
    PageLoaderModule,
    B2bSvgIconComponent,
    FilterByLocationTypePipe,
    GroupByCountryPipe,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogisticsPortInputV2Component implements OnInit {
  @ViewChild(MatAutocompleteTrigger) autocompleteTrigger: MatAutocompleteTrigger;

  @Input() public portFormGroup: FormGroup;
  @Input() public placeholder: string;
  @Input() public filterByType: LocationType | null = null;

  @Output() public onPortSelected = new EventEmitter<FreightCalculatorLocation>();
  @Output() public focusIn: EventEmitter<void> = new EventEmitter<void>();
  @Output() public focusOut: EventEmitter<void> = new EventEmitter<void>();
  @Output() public inputStarted: EventEmitter<void> = new EventEmitter<void>();
  @Output() public inputCleared: EventEmitter<void> = new EventEmitter<void>();

  public selectedPortName: string | null = null;
  public selectedCountryCode: string | null = null;

  readonly selectedLocationType = signal<LocationType | null>(null);

  public nameControl: FormControl;
  public idControl: FormControl;

  private destroyRef = inject(DestroyRef);
  private changeDetectionRef = inject(ChangeDetectorRef);
  private searchV2Service = inject(SearchV2Service);


  protected readonly componentItemKey = componentItemKey;
  protected readonly getCode = getCode;

  public directions: FreightCalculatorLocation[] | null = null;


  public isLoading: boolean = false;
  public isAutocompleteOpen: boolean = false;
  public idError: boolean = false;
  public shouldShowAutocomplete: boolean = false;

  public readonly ICON_MAP = ICON_MAP
  public readonly LOCATION_TRANSLATION_MAP = LOCATION_TRANSLATION_MAP;

  readonly iconData = computed(() => {
    const type = this.selectedLocationType();
    return type ? (ICON_MAP[type] ?? DEFAULT_ICON) : DEFAULT_ICON;
  });

  public ngOnInit() {
    this.nameControl = this.portFormGroup.controls['name'] as FormControl;
    this.idControl = this.portFormGroup.controls['id'] as FormControl;

    this.initSearchInputListener();
    this.initFormChangeListeners();
  }

  private initFormChangeListeners(): void {
    this.portFormGroup.controls['country'].valueChanges
      .pipe(
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(country => {
        if (country && country !== this.selectedCountryCode) {
          this.selectedCountryCode = country;
          this.changeDetectionRef.markForCheck();
        }
      });

    this.portFormGroup.controls['name'].valueChanges
      .pipe(
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(name => {
        if (name && name !== this.selectedPortName) {
          this.selectedPortName = name;
        }
      });

    this.portFormGroup.controls['locationTypes'].valueChanges
      .pipe(
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(locationTypes => {
        if (locationTypes && locationTypes.length > 0) {
          this.selectedLocationType.set(locationTypes[0]);
        }
      });
  }

  public initSearchInputListener(): void {
    this.nameControl.valueChanges.pipe(
      distinctUntilChanged(),
      tap(value => this.handleInputChange(value)),
      filter(value => this.isValidSearchTerm(value)),
      tap(() => this.prepareForSearch()),
      debounceTime(300),
      switchMap(term =>
        this.fetchDirectionsV2(term).pipe(
          catchError(err => {
            console.log('ERROR: logistics-port-input-v2.component:fetchDirectionsV2:error', err);
            this.isLoading = false;
            return EMPTY;
          })
        )
      ),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe();

  }

  private handleInputChange(value: string): void {
    const normalized = this.normalize(value);

    if (!normalized) {
      this.resetOnEmptyInput();
      this.inputCleared.emit();
      this.shouldShowAutocomplete = false;
    } else {
      this.inputStarted.emit();
      this.idError = false;
      this.shouldShowAutocomplete = true;
      this.changeDetectionRef.markForCheck();
    }
  }

  private isValidSearchTerm(value: string): boolean {
    const normalized = this.normalize(value);
    return normalized.length >= 2 && normalized !== this.selectedPortName;
  }

  private prepareForSearch(): void {
    this.isLoading = true;
    this.selectedLocationType.set(null);
    if (this.idControl.value) {
      this.idControl.setValue(null);
    }
  }

  private fetchDirectionsV2(term: string): any {
    const normalized = this.normalize(term);

    return this.searchV2Service.searchLocations({ query: normalized, limit: 5 }).pipe(
      map((response: LoCodeLocationResponse[]) =>
        response.map((item: LoCodeLocationResponse) => ({
          ...item,
          countryName: getName(item.country),
        }))
      ),
      tap((response: FreightCalculatorLocation[]) => {
        this.directions = response;
        this.isLoading = false;
        this.changeDetectionRef.markForCheck();
      })
    );
  }

  private normalize(value: string | null | undefined): string {
    return (value ?? '').toString().trim();
  }

  private resetOnEmptyInput(): void {
    this.selectedPortName = null;
    this.selectedCountryCode = null;
    this.selectedLocationType.set(null);
    if (this.idControl.value) {
      this.idControl.setValue(null, { emitEvent: false });
    }
    this.directions = null;
    this.isLoading = false;
    this.shouldShowAutocomplete = false;
    this.changeDetectionRef.markForCheck();
  }

  public onSelectDestination(
    direction: FreightCalculatorLocation,
    selectedLocationType: LocationType,
    event: MatOptionSelectionChange<FreightCalculatorLocation>
  ): void {
    if (!event.isUserInput) {
      return;
    }

    this.selectedPortName = direction.name;
    this.selectedCountryCode =
      direction.country ??
      (direction.country ? getCode(direction.country) : null);
    this.portFormGroup.controls['id'].setValue(direction.id);
    this.portFormGroup.controls['name'].setValue(direction.name);
    this.portFormGroup.controls['country'].setValue(direction.country);
    this.portFormGroup.controls['location'].setValue(direction.location);
    this.portFormGroup.controls['postcode'].setValue(direction.postcode);
    this.portFormGroup.controls['latitude'].setValue(direction.latitude);
    this.portFormGroup.controls['longitude'].setValue(direction.longitude);
    this.portFormGroup.controls['locationTypes'].setValue(direction.locationTypes);

    this.selectedLocationType.set(selectedLocationType);

    const payload: FreightCalculatorLocation = {
      ...direction,
      selectedLocationType,
    };

    this.onPortSelected.emit(payload);
    this.directions = null;
    this.shouldShowAutocomplete = false;
    this.changeDetectionRef.markForCheck();
    this.closePanel();
  }

  public closePanel(): void {
    if (this.autocompleteTrigger) {
      this.autocompleteTrigger.closePanel();
    }
  }

  public toggleAutocompleteOpen(): void {
    this.isAutocompleteOpen = !this.isAutocompleteOpen;

    if (!this.isAutocompleteOpen) {
      this.idError = !this.idControl.value;
    }
  }

  public markFormControlsAsTouched(): void {
    this.nameControl.markAsTouched();
    this.idError = !this.idControl.value;
    this.changeDetectionRef.markForCheck();
  }
}
