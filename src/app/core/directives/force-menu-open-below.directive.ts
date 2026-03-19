import { Directive, DestroyRef, inject } from '@angular/core';
import { ConnectedPosition } from '@angular/cdk/overlay';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatMenuTrigger } from '@angular/material/menu';
import { DeviceExtensionService } from '../services/device-extension.service';

@Directive({
  standalone: true,
  selector: '[b2bForceMenuOpenBelow]',
})
export class ForceMenuOpenBelowDirective {
  private readonly destroyRef = inject(DestroyRef);
  private readonly deviceExtensionService = inject(DeviceExtensionService);
  private readonly menuTrigger = inject(MatMenuTrigger, { host: true, optional: true });

  constructor() {
    if (!this.menuTrigger) return;
    this.menuTrigger.menuOpened
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.updatePosition());
  }

  private updatePosition(): void {
    if (!this.menuTrigger) return;
    const overlayRef = (this.menuTrigger as unknown as { _overlayRef?: { getConfig: () => { positionStrategy: { withPositions: (p: ConnectedPosition[]) => void; withPush?: (v: boolean) => void }; updatePosition?: () => void } } })?._overlayRef;
    const positionStrategy = overlayRef?.getConfig?.().positionStrategy;
    if (!positionStrategy?.withPositions) return;
    const isDesktop = !this.deviceExtensionService.isMobile();
    const positions: ConnectedPosition[] = isDesktop
      ? [
          { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top' },
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
          { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top' },
        ]
      : [
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
          { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top' },
        ];
    try {
      positionStrategy.withPositions(positions);
      positionStrategy.withPush?.(false);
      (overlayRef as { updatePosition?: () => void })?.updatePosition?.();
    } catch {
      // ignore
    }
  }
}
