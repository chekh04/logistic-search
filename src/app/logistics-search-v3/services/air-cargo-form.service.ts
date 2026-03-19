import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import {
  MeasurementUnit,
  WeightUnit,
} from '../components/shipping-selector/models/container-type-select.models';

@Injectable({
  providedIn: 'root',
})
export class AirCargoFormService {
  public readonly form = new FormGroup({
    dimensions: new FormGroup({
      length: new FormControl<number | null>(null, [Validators.required]),
      width: new FormControl<number | null>(null, [Validators.required]),
      height: new FormControl<number | null>(null, [Validators.required]),
    }),
    volume: new FormControl<number | null>(null),
    weight: new FormControl<number | null>(null, [Validators.required]),
    measurementUnit: new FormControl<MeasurementUnit>(
      MeasurementUnit.Centimeters,
      { nonNullable: true }
    ),
    weightUnit: new FormControl<WeightUnit>(WeightUnit.Kilograms, {
      nonNullable: true,
    }),
  });

  public reset(): void {
    this.form.reset({
      measurementUnit: MeasurementUnit.Centimeters,
      weightUnit: WeightUnit.Kilograms,
    });
  }
}
