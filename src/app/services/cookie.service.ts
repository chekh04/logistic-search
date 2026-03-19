import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CookieService {
  getCookie(_key: string): string {
    return '';
  }

  setCookie(_key: string, _value: string, _days?: number): void {
    // Stub - no-op
  }

  deleteCookie(_key: string): void {
    // Stub - no-op
  }
}
