import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../../core/pipes/translate.pipe';
import { B2bSvgIconComponent } from '../../../../../shared/components/svg-icon/b2b-svg-icon.component';
import { SelectedShippingType } from '../../models/selected-shipping-type.models';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'b2b-sea-shipping',
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    B2bSvgIconComponent
  ],
  templateUrl: './sea-shipping.component.html',
  styleUrl: './sea-shipping.component.scss'
})
export class SeaShippingComponent {
  @Input() containers: SelectedShippingType[] = [];
  @Input() selectedContainer: SelectedShippingType | null = null;
  @Input() slimStyle: boolean = false;
  @Input() form: FormGroup | null = null;
  @Output() selectContainer = new EventEmitter<SelectedShippingType>();

  public onSelect(container: SelectedShippingType): void {
    this.form?.get('containerType')?.setValue(container);
    this.selectContainer.emit(container);
  }

  public isSelected(container: SelectedShippingType): boolean {
    const formContainer = this.form?.get('containerType')?.value as SelectedShippingType | null;

    return (
      formContainer?.value === container.value ||
      this.selectedContainer?.value === container.value
    );
  }
}

