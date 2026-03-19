import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DirectionsService {
  private searchDate = new Date().toISOString().split('T')[0];
  private searchContainerType = '20ST';

  getSearchDate(): string {
    return this.searchDate;
  }

  updateSearchDate(date: string | Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return (this.searchDate = `${year}-${month}-${day}`);
  }

  updateSearchContainerType(containerType: string): void {
    this.searchContainerType = containerType || '20ST';
  }
}
