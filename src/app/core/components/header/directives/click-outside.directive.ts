import { Directive, ElementRef, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Directive({
  selector: '[b2bClickOutside]',
  standalone: true,
})
export class ClickOutsideDirective {
  @Input() excludeElement: ElementRef | null = null;
  @Input() isListenerActive = true;
  @Input() ignoreOverlayClicks = false;
  @Output() clickOutside = new EventEmitter<void>();

  constructor(private el: ElementRef) {}

  @HostListener('document:mousedown', ['$event.target'])
  onClick(targetElement: HTMLElement): void {
    if (!this.isListenerActive) return;
    const clickedInside = this.el.nativeElement.contains(targetElement);
    const clickedOnExcluded = this.excludeElement?.nativeElement?.contains(targetElement);
    const clickedOnOverlay = this.ignoreOverlayClicks && targetElement?.closest?.('.cdk-overlay-container');
    if (!clickedInside && !clickedOnExcluded && !clickedOnOverlay) {
      this.clickOutside.emit();
    }
  }
}
