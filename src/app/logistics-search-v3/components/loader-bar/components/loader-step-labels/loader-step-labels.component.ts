import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslatePipe } from '../../../../../core/pipes/translate.pipe';

@Component({
  selector: 'b2b-loader-step-labels',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './loader-step-labels.component.html',
  styleUrl: './loader-step-labels.component.scss',
})
export class LoaderStepLabelsComponent {
  @Input() progress = 0;

  public stepLabels = [
    'FREIGHT_CALCULATOR.LOADER.LABEL_1',
    'FREIGHT_CALCULATOR.LOADER.LABEL_2',
    'FREIGHT_CALCULATOR.LOADER.LABEL_3',
  ];

  get currentLabel(): string {
    if (this.progress <= 33) return this.stepLabels[0];
    if (this.progress <= 66) return this.stepLabels[1];
    return this.stepLabels[2];
  }
}

