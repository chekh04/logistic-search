import { ChangeDetectorRef, Component, Input, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, timer } from 'rxjs';
import { map, takeUntil, takeWhile } from 'rxjs/operators';
import { LoaderProgressBarComponent } from './components/loader-progress-bar/loader-progress-bar.component';
import { LoaderStepLabelsComponent } from './components/loader-step-labels/loader-step-labels.component';

@Component({
  selector: 'b2b-loader-bar',
  standalone: true,
  imports: [CommonModule, LoaderProgressBarComponent, LoaderStepLabelsComponent],
  templateUrl: './loader-bar.component.html',
  styleUrl: './loader-bar.component.scss'
})
export class LoaderBarComponent implements OnDestroy {

  private _isLoading: boolean = false;
  private _internalShow: boolean = false;
  private _animationDuration: number = 12;
  private hideTimeout: ReturnType<typeof setTimeout> | null = null;

  @Input() set isLoading(value: boolean) {
    this._isLoading = value ?? false;
    this.handleStateChange();
  }
  get isLoading(): boolean {
    return this._isLoading;
  }

  @Input() set animationDuration(value: number) {
    this._animationDuration = value ?? 12;
  }
  get animationDuration(): number {
    return this._animationDuration;
  }

  private readonly minAnimationDurationSeconds = 6;
  private readonly animationCompletionDelayMs = 500;
  private readonly stopProgress$ = new Subject<void>();
  private readonly destroy$ = new Subject<void>();
  private readonly cdr = inject(ChangeDetectorRef);

  public progress = 0;

  public get shouldShow(): boolean {
    return this._internalShow && this._animationDuration >= this.minAnimationDurationSeconds;
  }

  public get animationDurationString(): string {
    return `${this._animationDuration}s`;
  }

  public ngOnDestroy(): void {
    this.stopProgressTimer();
    this.clearHideTimeout();
    this.destroy$.next();
    this.destroy$.complete();
  }

  private clearHideTimeout(): void {
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }
  }

  private startProgressTimer(): void {
    this.stopProgressTimer();
    this.progress = 0;

    const durationMs = this._animationDuration * 1000;
    const tick = 100;

    timer(0, tick)
      .pipe(
        map((step) => Math.min(1, (step * tick) / durationMs)),
        takeWhile((fraction) => fraction < 1, true),
        takeUntil(this.stopProgress$),
        takeUntil(this.destroy$)
      )
      .subscribe((fraction) => {
        this.progress = Math.round(fraction * 100);
        this.cdr.markForCheck();
      });
  }

  private stopProgressTimer(): void {
    this.stopProgress$.next();
  }

  private handleStateChange(): void {
    if (this.isLoading) {
      this.clearHideTimeout();
      this._internalShow = true;
      this.startProgressTimer();
    } else {
      this.stopProgressTimer();
      this.progress = 100;
      this.cdr.markForCheck();

      this.clearHideTimeout();
      this.hideTimeout = setTimeout(() => {
        this._internalShow = false;
        this.progress = 0;
        this.cdr.markForCheck();
      }, this.animationCompletionDelayMs);
    }
  }
}
