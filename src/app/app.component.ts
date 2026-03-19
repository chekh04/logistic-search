import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LogisticsSearchV3Component } from './logistics-search-v3/logistics-search-v3.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, LogisticsSearchV3Component],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'b2b-logistics-search-v3';

  onLogisticsSearch(_formData: unknown): void {
    // Handle search - stub
  }
}
