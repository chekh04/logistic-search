import { Component, EventEmitter, Output, inject, computed } from '@angular/core';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
import { LogisticsRecentlySearchService } from '../../services/logistics-recently-search.service';
import { getCode } from 'country-list';
import { B2bSvgIconComponent } from '../../../shared/components/svg-icon/b2b-svg-icon.component';
import { ICON_MAP, DEFAULT_ICON } from '../logistics-port-input-v2/icon-map';
import { LocationType } from '../../../services/search-v2/interfaces/search-location.interface';

@Component({
  selector: 'b2b-logistic-recent-search',
  standalone: true,
  imports: [TranslatePipe, B2bSvgIconComponent],
  templateUrl: './logistic-recent-search.component.html',
  styleUrls: ['./logistic-recent-search.component.scss'],
})
export class LogisticRecentSearchComponent {
  private service = inject(LogisticsRecentlySearchService);

  @Output() recentSelected = new EventEmitter<any>();
  @Output() clearRecent = new EventEmitter<void>();

  public recentList = this.service.recentSearches;
  public recentListWithIcons = computed(() =>
    (this.recentList() ?? []).map(item => ({
      ...item,
      fromIcon: this.resolveIcon(item.placeFrom),
      toIcon: this.resolveIcon(item.placeTo),
    }))
  );
  protected readonly getCode = getCode;

  public select(item: any): void {
    this.recentSelected.emit(item);
  }

  public onClear(): void {
    this.clearRecent.emit();
  }

  private resolveIcon(place: any): { src: string; cls?: string } {
    const locationType = place?.selectedLocationType ?? place?.locationTypes?.[0];
    return locationType ? ICON_MAP[locationType as LocationType] ?? DEFAULT_ICON : DEFAULT_ICON;
  }
}


