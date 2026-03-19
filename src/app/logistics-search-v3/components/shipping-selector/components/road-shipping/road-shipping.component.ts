import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '../../../../../core/pipes/translate.pipe';
import { B2bSvgIconComponent } from '../../../../../shared/components/svg-icon/b2b-svg-icon.component';
import { LogisticContainer } from '../../../../../models/logistic-container.model';
import { TruckTypeSelectorComponent } from './truck-type-selector/truck-type-selector/truck-type-selector.component';
import { ShippingTypeEnum, TruckType, TruckTypeOption } from '../../../../types/logistics.types';
import { SelectedShippingType } from '../../models/selected-shipping-type.models';
import { TRUCK_LOAD_OPTIONS } from '../../../../data/truck-load.data';
import { TRUCK_TYPES } from '../../../../data/truck-types.data';

@Component({
  selector: 'b2b-road-shipping',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslatePipe,
    ReactiveFormsModule,
    B2bSvgIconComponent,
    TruckTypeSelectorComponent
  ],
  templateUrl: './road-shipping.component.html',
  styleUrl: './road-shipping.component.scss'
})
export class RoadShippingComponent {
  @Input({ required: true }) form!: FormGroup;
  @Input() slimStyle: boolean = false;

  @Output() applyRoadShipping = new EventEmitter<SelectedShippingType>();
  @Output() cancel = new EventEmitter<void>();

  public TRUCK_LOAD_OPTIONS = TRUCK_LOAD_OPTIONS;
  public TRUCK_TYPES_LIST = TRUCK_TYPES;

  private get truckLoadTypeControl(): FormControl<any | null> {
    return this.form.get('truckLoadType') as FormControl<any | null>;
  }

  private get truckTypeControl(): FormControl<string | null> {
    return this.form.get('truckType') as FormControl<string | null>;
  }

  public get selectedTruckType(): string | null {
    return this.truckTypeControl.value ?? null;
  }

  onSelectTruckType(truckType: TruckTypeOption): void {
    this.truckTypeControl.setValue(truckType.value);
  }

  onSelectTruckLoadType(container: any): void {
    this.truckLoadTypeControl.setValue(container);
  }

  isTruckLoadSelected(container: any): boolean {
    return this.truckLoadTypeControl.value?.value === container.value;
  }

  onApply(): void {
    const truckType = this.truckTypeControl.value;
    const truckTypeViewValue = this.TRUCK_TYPES_LIST.find(type => type.value === truckType)?.viewValue;

    this.applyRoadShipping.emit({
      shippingType: ShippingTypeEnum.ROAD,
      value: truckTypeViewValue ?? truckType ?? ''
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
