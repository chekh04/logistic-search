import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DeviceExtensionService {
  isMobile(): boolean {
    return typeof window !== 'undefined' && window.innerWidth < 768;
  }
}
