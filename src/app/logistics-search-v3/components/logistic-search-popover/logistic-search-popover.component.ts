import { Component, ElementRef, EventEmitter, Input, Output, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { LogisticsRecentlySearchService } from '../../services/logistics-recently-search.service';
import { LogisticRecentSearchComponent } from '../logistic-recent-search/logistic-recent-search.component';

@Component({
  selector: 'b2b-logistic-search-popover',
  standalone: true,
  imports: [NgClass, LogisticRecentSearchComponent],
  templateUrl: './logistic-search-popover.component.html',
  styleUrls: ['./logistic-search-popover.component.scss']
})
export class LogisticSearchPopoverComponent {
  private service = inject(LogisticsRecentlySearchService);

  @Input() inputElement?: ElementRef;
  @Output() selectRecent = new EventEmitter<any>();
  @Output() clearRecent = new EventEmitter<void>();

  public isPopoverActive = this.service.isPopoverActive;
  public recentSearches = this.service.recentSearches;

  onRecentSelected(item: any): void {
    this.selectRecent.emit(item);
  }

  onClearRecent(): void {
    this.clearRecent.emit();
  }
}


