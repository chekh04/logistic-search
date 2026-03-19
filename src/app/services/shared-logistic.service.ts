import { Injectable } from '@angular/core';
import { LogisticSearchForm } from '../models/logistic-search/logistic-search-form.model';
import { LogisticContainer } from '../models/logistic-container.model';

@Injectable({
  providedIn: 'root',
})
export class SharedLogisticService {
  containersSource: LogisticContainer[] = [
    { name: "20'ST", translate: 'CONTAINERS.20_STANDARD', value: '20 standard', code: '20ST' },
    { name: "40'ST", translate: 'CONTAINERS.40_STANDARD', value: '40 standard', code: '40ST' },
    { name: "40'HC", translate: 'CONTAINERS.40_HIGH_CUBE', value: '40 high cube', code: '40HC' },
    { name: "20'REF", translate: 'CONTAINERS.20_REFRIGERATED', value: '20 refrigerator', code: '20REF' },
    { name: "40'REF", translate: 'CONTAINERS.40_REFRIGERATED', value: '40 refrigerator', code: '40REF' },
    { name: "45'HC", translate: 'CONTAINERS.45_HIGH_CUBE', value: '45 high cube', code: '45HC' },
  ];

  onLogisticSearchV3(_data: LogisticSearchForm): void {
    // Stub - no-op
  }
}
