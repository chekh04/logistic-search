import { Component, Input } from '@angular/core';

@Component({
  selector: 'b2b-loader-progress-bar',
  standalone: true,
  imports: [],
  templateUrl: './loader-progress-bar.component.html',
  styleUrl: './loader-progress-bar.component.scss'
})
export class LoaderProgressBarComponent {
  @Input() animationDuration: string = '0.5s';
}
