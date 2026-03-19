import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class PlatformService {
  get isBrowser(): boolean {
    return true;
  }

  get isServer(): boolean {
    return false;
  }
}
