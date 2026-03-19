import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class MixpanelService {
  track(_event: string, _properties?: Record<string, unknown>): void {
    // Stub - no-op
  }
}
