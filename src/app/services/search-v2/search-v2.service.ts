import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoCodeLocationResponse } from './interfaces/search-location.interface';

@Injectable({
  providedIn: 'root',
})
export class SearchV2Service {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.searcherUrl;

  public searchLocations(searchData: {
    query: string;
    limit?: number;
    filters?: { country: string };
  }): Observable<LoCodeLocationResponse[]> {
    return this.http.post<LoCodeLocationResponse[]>(
      `${this.baseUrl}/api/v1/loCode/search`,
      searchData
    );
  }
}
