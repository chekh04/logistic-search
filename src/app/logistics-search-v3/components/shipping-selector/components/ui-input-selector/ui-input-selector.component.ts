import { Component, Input, ViewChild, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { B2bSvgIconComponent } from '../../../../../shared/components/svg-icon/b2b-svg-icon.component';

export interface MeasurementOption {
	value: string;
	viewValue: string;
}

@Component({
	selector: 'b2b-ui-input-selector',
	standalone: true,
	imports: [CommonModule, MatMenuModule, B2bSvgIconComponent],
	templateUrl: './ui-input-selector.component.html',
	styleUrl: './ui-input-selector.component.scss',
})
export class UiInputSelectorComponent {
	@Input() options: MeasurementOption[] = [];
	@Input() value: string | null = null;

	measurementChange = output<any>();

	@ViewChild(MatMenuTrigger) private menuTrigger?: MatMenuTrigger;

	get selectedOption(): MeasurementOption | undefined {
		if (this.value) {
			return this.options.find((option) => option.value === this.value);
		}

		return this.options[0];
	}

	onSelect(value: string): void {
		this.measurementChange.emit(value);
		this.menuTrigger?.closeMenu();
	}
}

