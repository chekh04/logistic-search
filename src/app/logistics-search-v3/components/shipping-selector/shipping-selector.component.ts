import {
  Component,
  ElementRef,
  ViewChild,
  inject,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
  DestroyRef,
  ChangeDetectorRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
import { SharedLogisticService } from '../../../services/shared-logistic.service';
import { B2bSvgIconComponent } from '../../../shared/components/svg-icon/b2b-svg-icon.component';
import { UiTogglerComponent } from '../../../ui/components/ui-toggler/ui-toggler.component';
import { ShippingTypeEnum } from '../../types/logistics.types';
import { UiTogglerOption } from '../../../ui/components/ui-toggler/ui-toggler-option.model';
import { AirShippingComponent } from './components/air-shipping/air-shipping.component';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { ClickOutsideDirective } from '../../../core/components/header/directives/click-outside.directive';
import { SeaShippingComponent } from './components/sea-shipping/sea-shipping.component';
import { RoadShippingComponent } from './components/road-shipping/road-shipping.component';
import { SHIPPING_TYPE_ICON_MAP, SHIPPING_TYPES_LIST } from './data/shipping-types.data';
import { SelectedShippingType } from './models/selected-shipping-type.models';
import { mapContainersToSelectedShippingTypes } from './utils/utils';
import { RailwayShippingComponent } from './components/railway-shipping/railway-shipping.component';
import { ShippingTypeSelectorComponent } from './components/shipping-type-selector/shipping-type-selector.component';
import { ForceMenuOpenBelowDirective } from '../../../core/directives/force-menu-open-below.directive';
import { DeviceExtensionService } from '../../../core/services/device-extension.service';
import { TRUCK_TYPES } from '../../data/truck-types.data';
import { RAILWAY_CONTAINERS } from '../../data/railway-containers.data';

@Component({
  selector: 'b2b-shipping-selector',
  standalone: true,
  imports: [
    FormsModule,
    MatMenuModule,
    TranslatePipe,
    ReactiveFormsModule,
    B2bSvgIconComponent,
    UiTogglerComponent,
    AirShippingComponent,
    ClickOutsideDirective,
    ForceMenuOpenBelowDirective,
    SeaShippingComponent,
    RoadShippingComponent,
    RailwayShippingComponent,
    ShippingTypeSelectorComponent
  ],
  templateUrl: './shipping-selector.component.html',
  styleUrls: ['./shipping-selector.component.scss'],
})
export class ShippingSelectorComponent implements OnInit, OnChanges {
  @Input() shippingControl: FormControl<ShippingTypeEnum | null>;
  @Input() seaForm?: FormGroup | null;
  @Input() airForm?: FormGroup | null;
  @Input() roadForm?: FormGroup | null;
  @Input() railwayForm?: FormGroup | null;
  @Input() isSingleMode: boolean = false;

  @Input() slimStyle: boolean = false;
  @Input() panelClass?: string;

  private logisticSharedService = inject(SharedLogisticService);
  private destroyRef = inject(DestroyRef);
  public cdr = inject(ChangeDetectorRef);

  @ViewChild(MatMenuTrigger) private menuTrigger?: MatMenuTrigger;
  @ViewChild('trigger') private trigger?: ElementRef<HTMLButtonElement>;

  public containers = mapContainersToSelectedShippingTypes(this.logisticSharedService.containersSource, ShippingTypeEnum.SEA);

  public selectIsFocused: boolean = false;
  public readonly ShippingTypeEnum = ShippingTypeEnum;

  public shippingSelectorValue: SelectedShippingType | Partial<SelectedShippingType>  = this.containers[0];

  public selectedShippingType: ShippingTypeEnum = ShippingTypeEnum.SEA;

  public SHIPPING_TYPES_LIST: UiTogglerOption[] = SHIPPING_TYPES_LIST;

  public readonly SHIPPING_TYPE_ICON_MAP = SHIPPING_TYPE_ICON_MAP;


  private readonly deviceExtensionService = inject(DeviceExtensionService);

  public isMobile = this.deviceExtensionService.isMobile();

    // LISTENER When select recently search item for autocomplete
    private initShippingTypeListener(): void {
      this.shippingControl?.valueChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(value => {
          if (value) {
            this.selectedShippingType = value;
            this.syncShippingSelectorValue();
          }
        });
    }

    private initSubFormsListeners(): void {
      const forms = [this.seaForm, this.airForm, this.roadForm, this.railwayForm];
      forms.forEach(form => {
        form?.valueChanges
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => this.syncShippingSelectorValue());
      });
    }

  ngOnInit(): void {
    this.syncSelectedShippingType();
    this.initShippingTypeListener();
    this.initSubFormsListeners();
    this.syncShippingSelectorValue();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['shippingControl'] || changes['seaForm'] || changes['airForm'] || changes['roadForm'] || changes['railwayForm']) {
      this.syncSelectedShippingType();
      this.syncShippingSelectorValue();
    }
  }

  public syncShippingSelectorValue(): void {
    const type = this.shippingControl?.value || this.selectedShippingType;
    let displayValue: Partial<SelectedShippingType> = null;

    switch (type) {
      case ShippingTypeEnum.SEA:
        displayValue = this.seaForm?.get('containerType')?.value || this.containers[0];
        break;
      case ShippingTypeEnum.ROAD:
        const roadValue = this.roadForm?.value;
        const truck = TRUCK_TYPES.find(t => t.value === roadValue?.truckType)?.viewValue || roadValue?.truckType;
        if (truck) {
          displayValue = {
            value: truck,
            shippingType: ShippingTypeEnum.ROAD
          };
        }
        break;
      case ShippingTypeEnum.AIR:
        const airValue = this.airForm?.value;
        const weight = airValue?.weight;
        const weightUnit = airValue?.weightUnit || 'kg';
        const measurementUnit = airValue?.measurementUnit;
        const isVolumeMode = measurementUnit === 'm³';

        if (isVolumeMode) {
          const volume = airValue?.volume;
          if (weight || volume) {
            displayValue = {
              value: `${weight || 0}${weightUnit}/${volume || 0}m³`,
              shippingType: ShippingTypeEnum.AIR
            };
          }
        } else {
          const dimensions = airValue?.dimensions;
          if (weight || (dimensions?.length && dimensions?.width && dimensions?.height)) {
            displayValue = {
              value: `${weight || 0}${weightUnit}/${dimensions?.length || 0}×${dimensions?.width || 0}×${dimensions?.height || 0}${measurementUnit || 'cm'}`,
              shippingType: ShippingTypeEnum.AIR
            };
          }
        }
        break;
      case ShippingTypeEnum.RAILWAY:
        displayValue = this.railwayForm?.get('containerType')?.value || RAILWAY_CONTAINERS[0];
        break;
    }

    if (displayValue) {
      this.shippingSelectorValue = displayValue;
      this.cdr.markForCheck();
    }
  }

  selectShippingType(value: ShippingTypeEnum | unknown): void {
    const type = value as ShippingTypeEnum;
    this.selectedShippingType = type;
    this.shippingControl?.setValue(type);
  }

  onSelectContainer(container: SelectedShippingType | Partial<SelectedShippingType>): void {
    this.shippingSelectorValue = container;
    this.menuTrigger?.closeMenu();
  }

  private syncSelectedShippingType(): void {
    if (this.shippingControl?.value) {
      this.selectedShippingType = this.shippingControl.value;
    }
  }

  public closeMenu(): void {
    this.menuTrigger?.closeMenu();
  }

  public onMenuOpened(): void {
    if (!this.isMobile || !this.trigger?.nativeElement) return;
    const width = this.trigger.nativeElement.offsetWidth;
    setTimeout(() => {
      const selector = this.panelClass
        ? `.mat-mdc-menu-panel.${this.panelClass}`
        : '.mat-mdc-menu-panel.container-type-dropdown:not(.container-type-dropdown-freight-index)';
      const panel = document.querySelector<HTMLElement>(selector);
      if (panel) {
        panel.style.setProperty('min-width', `${width}px`, 'important');
        panel.style.setProperty('width', `${width}px`, 'important');
      }
    }, 0);
  }

}
