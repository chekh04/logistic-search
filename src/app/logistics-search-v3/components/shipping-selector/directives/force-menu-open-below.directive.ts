import { Directive, DestroyRef, inject } from '@angular/core';
import { ConnectedPosition } from '@angular/cdk/overlay';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatMenuTrigger } from '@angular/material/menu';
import { DeviceExtensionService } from '../../../core/services/device-extension.service';


// This directive is used to force the menu to open mat dropdowns below on mobile devices without breaking the layout
@Directive({
  standalone: true,
  selector: '[b2bForceMenuOpenBelow]',
})
export class ForceMenuOpenBelowDirective {
  private readonly destroyRef = inject(DestroyRef);
  private readonly deviceExtensionService = inject(DeviceExtensionService);
  private readonly menuTrigger = inject(MatMenuTrigger, {
    host: true,
    optional: true,
  });

  constructor() {
    if (!this.menuTrigger) {
      return;
    }

    this.menuTrigger.menuOpened
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.updatePosition();
      });
  }

  private updatePosition(): void {
    if (!this.menuTrigger) {
      return;
    }

    const overlayRef = (this.menuTrigger as any)?._overlayRef;
    const positionStrategy = overlayRef?.getConfig?.().positionStrategy;

    if (!positionStrategy?.withPositions) {
      return;
    }

    const isDesktop = this.isDesktopViewport();

    const centeredDesktopPositions: ConnectedPosition[] = [
      { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top' },
      { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom' },
      { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
      { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top' },
    ];

    const mobilePositions: ConnectedPosition[] = [
      { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
      { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top' },
      { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top' },
    ];

    try {
      positionStrategy.withPositions(isDesktop ? centeredDesktopPositions : mobilePositions);
      positionStrategy.withPush?.(false);
      overlayRef?.updatePosition?.();
    } catch {}
  }

  private isDesktopViewport(): boolean {
    return !this.deviceExtensionService.isMobile();
  }
}

