import { Component, Input, OnInit, computed, signal, Output, EventEmitter, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../../core/pipes/translate.pipe';
import {
  MeasurementOption,
  UiInputSelectorComponent,
} from '../ui-input-selector/ui-input-selector.component';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  dimensionsFromVolume,
  volumeFromDimensions
} from './air-shipping.utils';
import {
  MeasurementUnit,
  WeightUnit,
  DimensionsValue,
} from '../../models/container-type-select.models';
import { SelectedShippingType } from '../../models/selected-shipping-type.models';
import { ShippingTypeEnum } from '../../../../types/logistics.types';
import { MEASUREMENTS_LIST, WEIGHTS_LIST } from './air-shipping.data';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs/operators';


@Component({
  selector: 'b2b-air-shipping',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslatePipe,
    UiInputSelectorComponent,
  ],
  templateUrl: './air-shipping.component.html',
  styleUrl: './air-shipping.component.scss',
})
export class AirShippingComponent implements OnInit {
  @Input({ required: true }) form!: FormGroup;
  @Input() slimStyle: boolean = false;

  @Output() applyAirShipping = new EventEmitter<SelectedShippingType>();
  @Output() cancel = new EventEmitter<void>();

  private destroyRef = inject(DestroyRef);

  public MEASUREMENTS_LIST: MeasurementOption[] =  MEASUREMENTS_LIST;
  public WEIGHTS_LIST: MeasurementOption[] = WEIGHTS_LIST;

  public selectedWeightValue: WeightUnit = WeightUnit.Kilograms;
  public selectedMeasurementValue = signal<MeasurementUnit>(MeasurementUnit.Centimeters);

  public isVolumeMode = computed(() => this.selectedMeasurementValue() === MeasurementUnit.CubicMeters);
  private showValidationErrors = false;

  ngOnInit(): void {
    this.syncUnitsWithForm();
    this.initFormListeners();
  }

  private initFormListeners(): void {
    this.initMeasurementUnitListener();
    this.initWeightUnitListener();
  }

  private initMeasurementUnitListener(): void {
    this.measurementUnitControl?.valueChanges
      .pipe(
        startWith(this.measurementUnitControl.value),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(value => {
        if (value) {
          this.selectedMeasurementValue.set(value);
        }
      });
  }

  private initWeightUnitListener(): void {
    this.weightUnitControl?.valueChanges
      .pipe(
        startWith(this.weightUnitControl.value),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(value => {
        if (value) {
          this.selectedWeightValue = value;
        }
      });
  }

  public get dimensionsForm(): FormGroup {
    return this.form;
  }

  public shouldShowError(control: AbstractControl | null): boolean {
    if (!control) {
      return false;
    }

    return this.showValidationErrors && control.invalid;
  }

  public hasRequiredError(control: AbstractControl | null): boolean {
    return !!control?.hasError('required');
  }

  public hasDimensionsError(): boolean {
    if (this.isVolumeMode()) {
      return this.shouldShowError(this.dimensionsForm.get('volume'));
    }

    return (
      this.shouldShowError(this.dimensionsForm.get('dimensions.height')) ||
      this.shouldShowError(this.dimensionsForm.get('dimensions.width')) ||
      this.shouldShowError(this.dimensionsForm.get('dimensions.length'))
    );
  }

  public hasWeightError(): boolean {
    return this.shouldShowError(this.dimensionsForm.get('weight'));
  }

  public selectMeasurement(value: MeasurementUnit): void {
    this.selectedMeasurementValue.set(value);
    this.measurementUnitControl?.patchValue(value);
    this.syncValidators();

    if (this.isVolumeMode()) {
      this.fillVolumeFromDimensions();
    } else {
      this.fillDimensionsFromVolume();
    }
  }

  public selectWeight(value: WeightUnit): void {
    this.selectedWeightValue = value;
    this.weightUnitControl?.patchValue(value);
  }

  private get dimensionsGroup(): FormGroup {
    return this.dimensionsForm.get('dimensions') as FormGroup;
  }

  private get volumeControl(): FormControl<number | null> {
    return this.dimensionsForm.get('volume') as FormControl<number | null>;
  }

  private get weightControl(): FormControl<number | null> {
    return this.dimensionsForm.get('weight') as FormControl<number | null>;
  }

  private get measurementUnitControl(): FormControl<MeasurementUnit | null> | null {
    return this.dimensionsForm.get('measurementUnit') as FormControl<
      MeasurementUnit | null
    >;
  }

  private get weightUnitControl(): FormControl<WeightUnit | null> | null {
    return this.dimensionsForm.get('weightUnit') as FormControl<WeightUnit | null>;
  }

  private getDimensionsValue(): DimensionsValue {
    return this.dimensionsGroup.value as DimensionsValue;
  }

  private fillVolumeFromDimensions(): void {
    const volume = volumeFromDimensions(this.getDimensionsValue());

    if (volume === null) {
      return;
    }

    this.volumeControl.patchValue(volume);
  }

  private fillDimensionsFromVolume(): void {
    const dimensions = dimensionsFromVolume(this.volumeControl.value);

    if (!dimensions) {
      return;
    }

    this.dimensionsGroup.setValue(dimensions);
    this.volumeControl.reset();
  }

  private syncUnitsWithForm(): void {
    const measurement = this.measurementUnitControl?.value ?? MeasurementUnit.Centimeters;
    this.selectedMeasurementValue.set(measurement);
    this.syncValidators();

    this.selectedWeightValue =
      this.weightUnitControl?.value ?? WeightUnit.Kilograms;
  }

  private syncValidators(): void {
    if (this.isVolumeMode()) {
      this.enableVolumeValidators();
    } else {
      this.enableDimensionsValidators();
    }
  }

  private enableVolumeValidators(): void {
    this.volumeControl.setValidators([Validators.required]);
    this.volumeControl.updateValueAndValidity();

    Object.keys(this.dimensionsGroup.controls).forEach(key => {
      const control = this.dimensionsGroup.get(key);
      if (control) {
        control.clearValidators();
        control.updateValueAndValidity();
      }
    });
  }

  private enableDimensionsValidators(): void {
    this.volumeControl.clearValidators();
    this.volumeControl.updateValueAndValidity();

    Object.keys(this.dimensionsGroup.controls).forEach(key => {
      const control = this.dimensionsGroup.get(key);
      if (control) {
        control.setValidators([Validators.required]);
        control.updateValueAndValidity();
      }
    });
  }

  onApply(): void {
    if (this.dimensionsForm.invalid) {
      this.showValidationErrors = true;
      this.dimensionsForm.markAllAsTouched();
      return;
    }

    this.showValidationErrors = false;
    const weight = this.weightControl.value ?? 0;
    const weightUnit = this.selectedWeightValue;

    let value: string;
    if (this.isVolumeMode()) {
      const volume = this.volumeControl.value ?? 0;
      value = `${weight}${weightUnit}/${volume}${MeasurementUnit.CubicMeters}`;
    } else {
      const dimensions = this.getDimensionsValue();
      const measurementUnit = this.selectedMeasurementValue();
      value = `${weight}${weightUnit}/${dimensions.length}×${dimensions.width}×${dimensions.height}${measurementUnit}`;
    }

    const shippingOptions: SelectedShippingType = {
      value,
      shippingType: ShippingTypeEnum.AIR
    };

    this.applyAirShipping.emit(shippingOptions);
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
