import { Component, Input } from '@angular/core';
import { AngularSvgIconModule } from 'angular-svg-icon';

@Component({
  selector: 'b2b-svg-icon',
  standalone: true,
  imports: [AngularSvgIconModule],
  template: `<svg-icon [src]="src" [svgClass]="svgClass"></svg-icon>`,
})
export class B2bSvgIconComponent {
  @Input() src: string;
  @Input() svgClass?: string;
}
