import { Directive, ElementRef, HostBinding, HostListener, inject } from '@angular/core';

@Directive({ selector: '[crmDropdown]', exportAs: 'crmDropdown', standalone: false })
export class DropdownDirective {
  private readonly element = inject(ElementRef<HTMLElement>);
  @HostBinding('class.open') isOpen = false;

  @HostListener('click') toggle(): void {
    this.isOpen = !this.isOpen;
  }
  @HostListener('document:keydown.escape') close(): void {
    this.isOpen = false;
  }
  @HostListener('document:click', ['$event']) outsideClick(event: MouseEvent): void {
    if (!this.element.nativeElement.contains(event.target as Node)) this.isOpen = false;
  }
}
