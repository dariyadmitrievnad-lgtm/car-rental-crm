import { Component, Input } from '@angular/core';

@Component({ selector: 'main-button', templateUrl: './button.html', standalone: false })
export class Button {
  @Input() title = '';
  @Input() type: 'button' | 'submit' = 'submit';
  @Input() variant = 'primary';
  @Input() disabled = false;
}
