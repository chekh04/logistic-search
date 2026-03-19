import { Component } from '@angular/core';

@Component({
  selector: 'b2b-page-loader',
  standalone: true,
  template: `
    <div class="lds-roller">
      @for (i of [1,2,3,4,5,6,7,8]; track i) {
        <div></div>
      }
    </div>
  `,
  styleUrls: ['./page-loader.component.scss'],
})
export class PageLoaderComponent {}
