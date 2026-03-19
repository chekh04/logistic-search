import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DailySearchLimitService {
  trackSearch(): boolean {
    return true;
  }
}
