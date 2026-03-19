import { Component, input, output, signal, WritableSignal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiTogglerOption } from './ui-toggler-option.model';
import { B2bSvgIconComponent } from '../../../shared/components/svg-icon/b2b-svg-icon.component';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';

@Component({
  selector: 'ui-toggler',
  standalone: true,
  imports: [CommonModule, B2bSvgIconComponent, TranslatePipe],
  templateUrl: './ui-toggler.component.html',
  styleUrl: './ui-toggler.component.scss',
})
export class UiTogglerComponent {
  optionSelected = output<unknown>();
  options = input.required<UiTogglerOption[]>();
  activeValue = input<unknown>('');

  activeOption: WritableSignal<unknown> = signal('');

  constructor() {
    effect(
      () => {
        const opts = this.options();
        const external = this.activeValue();
        if (external) {
          this.activeOption.set(external);
          return;
        }
        if (opts.length > 0) {
          this.activeOption.set(opts[0].value);
        }
      },
      { allowSignalWrites: true }
    );
  }

  selectOption(value: unknown): void {
    this.activeOption.set(value);
    this.optionSelected.emit(value);
  }
}
