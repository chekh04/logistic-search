import { Component, Input, ViewChild, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { TranslatePipe } from '../../../../../core/pipes/translate.pipe';
import { B2bSvgIconComponent } from '../../../../../shared/components/svg-icon/b2b-svg-icon.component';

export interface TransportationTypeOption {
	value: string;
	label: string;
}

@Component({
	selector: 'b2b-transportation-type-selector',
	standalone: true,
	imports: [CommonModule, MatMenuModule, B2bSvgIconComponent, TranslatePipe],
	templateUrl: './transportation-type-selector.component.html',
	styleUrl: './transportation-type-selector.component.scss',
})
export class TransportationTypeSelectorComponent {
	@Input() options: TransportationTypeOption[] = [];
	@Input() value: any | null = null;
	@Input() fullWidthMenu: boolean = false;

	transportationTypeChange = output<TransportationTypeOption>();

	@ViewChild(MatMenuTrigger) private menuTrigger?: MatMenuTrigger;

	get selectedOption(): TransportationTypeOption | undefined {
		if (this.value) {
			return this.options.find((option) => option.value === this.value);
		}

		return undefined;
	}

	onSelect(value: TransportationTypeOption): void {
		this.transportationTypeChange.emit(value);
		this.menuTrigger?.closeMenu();
	}
}
