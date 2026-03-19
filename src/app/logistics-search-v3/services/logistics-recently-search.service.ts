import { Injectable, signal, inject } from '@angular/core';
import { CookieService } from '../../services/cookie.service';

@Injectable({
  providedIn: 'root',
})
export class LogisticsRecentlySearchService {
  MAX_RECENT_SEARCHES = 7;
  private readonly COOKIE_KEY = 'recentLogisticsSearchesV3';
  public recentSearches = signal<any[]>([]);

  public inputFocused = signal(false);
  public isPopoverActive = signal(false);

  private cookieService = inject(CookieService);

  constructor() {
    this.loadRecentSearches();
  }

  public getRecentSearches(): any[] {
    try {
      const raw = this.cookieService.getCookie(this.COOKIE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      console.error('Failed to parse recent searches:', error);
      return [];
    }
  }

  public addRecentSearch(entry: any): void {
    const current = this.getRecentSearches();
    const filtered = this.removeDuplicates(current, entry);
    const updated = [entry, ...filtered].slice(0, this.MAX_RECENT_SEARCHES);

    this.saveToCookie(updated);
  }

  private removeDuplicates(items: any[], newEntry: any): any[] {
    return items.filter(item => {
      const isDuplicate =
        item.placeFrom?.id === newEntry.placeFrom?.id &&
        item.placeTo?.id === newEntry.placeTo?.id &&
        item.shippingType === newEntry.shippingType;

      return !isDuplicate;
    });
  }

  private saveToCookie(items: any[]): void {
    const jsonString = JSON.stringify(items);
    const sizeInBytes = this.calculateSize(jsonString);

    if (this.exceedsCookieLimit(sizeInBytes)) {
      const trimmed = this.trimToFitCookie(items);
      this.persistToCookie(trimmed);
      return;
    }

    this.persistToCookie(items);
  }

  private calculateSize(jsonString: string): number {
    return new Blob([jsonString]).size;
  }

  private exceedsCookieLimit(sizeInBytes: number): boolean {
    const COOKIE_SIZE_LIMIT = 4096; // 4KB
    return sizeInBytes > COOKIE_SIZE_LIMIT;
  }

  private trimToFitCookie(items: any[]): any[] {
    let trimmedCount = items.length - 1;

    while (trimmedCount > 0) {
      const trimmed = items.slice(0, trimmedCount);
      const trimmedSize = this.calculateSize(JSON.stringify(trimmed));

      if (!this.exceedsCookieLimit(trimmedSize)) {
        return trimmed;
      }

      trimmedCount--;
    }

    return [];
  }

  private persistToCookie(items: any[]): void {
    this.cookieService.setCookie(this.COOKIE_KEY, JSON.stringify(items), 365);
    this.recentSearches.set(items);
  }

  public clearRecentSearches(): void {
    this.cookieService.deleteCookie(this.COOKIE_KEY);
    this.recentSearches.set([]);
  }

  private loadRecentSearches(): void {
    this.recentSearches.set(this.getRecentSearches());
  }

  public onFocus(): void {
    this.inputFocused.set(true);
    this.togglePopover(true);
  }

  public onFocusOut(): void {
    this.inputFocused.set(false);
    this.togglePopover(false);
  }

  public clickOutside(): void {
    this.closePopover();
  }

  public togglePopover(state: boolean): void {
    this.isPopoverActive.set(state);
  }

  public closePopover(): void {
    this.isPopoverActive.set(false);
  }
}
