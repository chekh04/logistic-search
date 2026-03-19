import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { B2bSvgIconComponent } from '../../../../../shared/components/svg-icon/b2b-svg-icon.component';
import { ShippingTypeEnum } from '../../../../types/logistics.types';
import { UiTogglerOption } from '../../../../../ui/components/ui-toggler/ui-toggler-option.model';
import { TranslatePipe } from '../../../../../core/pipes/translate.pipe';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';

@Component({
  selector: 'b2b-shipping-type-selector',
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    B2bSvgIconComponent,
    MatMenuModule
  ],
  templateUrl: './shipping-type-selector.component.html',
  styleUrl: './shipping-type-selector.component.scss'
})
export class ShippingTypeSelectorComponent {
  @Input() shippingTypes: UiTogglerOption[] = [];
  @Input() selectedType: ShippingTypeEnum | null = null;
  @Output() typeSelected = new EventEmitter<ShippingTypeEnum>();

  @ViewChild(MatMenuTrigger) menuTrigger?: MatMenuTrigger;

  public onSelect(shippingType: UiTogglerOption): void {
    this.typeSelected.emit(shippingType.value as ShippingTypeEnum);
    this.menuTrigger?.closeMenu();
  }

  public isSelected(shippingType: UiTogglerOption): boolean {
    return this.selectedType === shippingType.value;
  }

  public getSelectedLabel(): string {
    const selected = this.shippingTypes.find(type => type.value === this.selectedType);
    return selected?.label || 'QUICK_LOGISTICS.SEA';
  }

  public getSelectedIcon(): string {
    const selected = this.shippingTypes.find(type => type.value === this.selectedType);
    return selected?.iconPath || 'assets/images/logistic-v2/icons/boat.svg';
  }
}

