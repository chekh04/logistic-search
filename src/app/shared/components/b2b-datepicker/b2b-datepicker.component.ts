import {
  Component,
  ChangeDetectorRef,
  inject,
  Input,
  ViewChild,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatDatepicker, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { NgxInputVersionEnum } from '../../enum/ngx-input-version.enum';

export interface IconPosition {
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
}

@Component({
  selector: 'b2b-datepicker',
  standalone: true,
  imports: [
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatNativeDateModule,
  ],
  templateUrl: './b2b-datepicker.component.html',
  styleUrls: ['./b2b-datepicker.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => B2bDatepickerComponent),
      multi: true,
    },
  ],
})
export class B2bDatepickerComponent implements ControlValueAccessor {
  @ViewChild('picker') picker?: MatDatepicker<Date>;

  @Input() maxDate: Date;
  @Input() inputClassName = '';
  @Input() placeholder = 'Choose a date';
  @Input() iconName?: string;
  @Input() iconPosition?: Partial<IconPosition>;
  @Input() forceOpenBelow = false;
  @Input() today: string | Date | null = new Date();
  @Input() version = NgxInputVersionEnum.B2B;
  @Input() label?: string;
  @Input() showErrorsOnBlur = false;
  @Input() error = false;

  value: Date | null = null;
  disabled = false;
  private onChange: (value: Date | null) => void = () => {};
  private onTouched: () => void = () => {};
  private cdr = inject(ChangeDetectorRef);

  readonly NgxInputVersionEnum = NgxInputVersionEnum;

  writeValue(value: Date | null): void {
    this.value = value;
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: Date | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  onDateChange(date: Date | string | null): void {
    const d = date ? (date instanceof Date ? date : new Date(date)) : null;
    this.value = d;
    this.onChange(d);
    if (this.forceOpenBelow) {
      setTimeout(() => this.picker?.close());
    }
  }

  onClosed(): void {
    if (this.showErrorsOnBlur) {
      this.onTouched();
      this.markFormControlsAsTouched();
    }
  }

  markFormControlsAsTouched(): void {
    this.cdr.markForCheck();
  }
}
