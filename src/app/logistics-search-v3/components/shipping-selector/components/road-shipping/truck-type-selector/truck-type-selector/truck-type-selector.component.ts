import { Component, Input, ViewChild, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { B2bSvgIconComponent } from '../../../../../../../shared/components/svg-icon/b2b-svg-icon.component';
import { TruckTypeOption } from '../../../../../../types/logistics.types';
import { TranslatePipe } from '../../../../../../../core/pipes/translate.pipe';


@Component({
	selector: 'b2b-truck-type-selector',
	standalone: true,
	imports: [CommonModule, MatMenuModule, B2bSvgIconComponent, TranslatePipe],
	templateUrl: './truck-type-selector.component.html',
	styleUrl: './truck-type-selector.component.scss',
})
export class TruckTypeSelectorComponent {
	@Input() options: TruckTypeOption[] = [];
	@Input() value: any | null = null;
  @Input() fullWidthMenu: boolean = false;

	truckTypeChange = output<TruckTypeOption>();

	@ViewChild(MatMenuTrigger) private menuTrigger?: MatMenuTrigger;

	get selectedOption(): TruckTypeOption | undefined {
		if (this.value) {
			return this.options.find((option) => option.value === this.value);
		}

		return this.options[0];
	}

	onSelect(value: TruckTypeOption): void {
		this.truckTypeChange.emit(value);
		this.menuTrigger?.closeMenu();
	}
}
