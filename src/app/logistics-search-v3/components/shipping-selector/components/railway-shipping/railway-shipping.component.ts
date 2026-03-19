import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SelectedShippingType } from '../../models/selected-shipping-type.models';
import { RAILWAY_CONTAINERS } from '../../../../data/railway-containers.data';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../../core/pipes/translate.pipe';
import { B2bSvgIconComponent } from '../../../../../shared/components/svg-icon/b2b-svg-icon.component';

@Component({
  selector: 'b2b-railway-shipping',
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    B2bSvgIconComponent,
    ReactiveFormsModule
  ],
  templateUrl: './railway-shipping.component.html',
  styleUrl: './railway-shipping.component.scss'
})
export class RailwayShippingComponent {
  @Input() containers: SelectedShippingType[] = [];
  @Input() selectedContainer: SelectedShippingType | null = null;
  @Input() slimStyle: boolean = false;
  @Input() form: FormGroup | null = null;
  @Output() applyRailwayShipping = new EventEmitter<SelectedShippingType>();

  public RAILWAY_CONTAINERS = RAILWAY_CONTAINERS;


  public onSelect(container: SelectedShippingType): void {
    this.form?.get('containerType')?.setValue(container);
    this.applyRailwayShipping.emit(container);
  }

  public isSelected(container: SelectedShippingType): boolean {
    const formContainer = this.form?.get('containerType')?.value as SelectedShippingType | null;

    return (
      formContainer?.value === container.value ||
      this.selectedContainer?.value === container.value
    );
  }
}
