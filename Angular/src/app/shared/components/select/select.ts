import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({ selector: 'main-select', templateUrl: './select.html', standalone: false })
export class Select {
  @Input() label = '';
  @Input() value = '';
  @Input() options: { value: string; label: string }[] = [];
  @Output() valueChange = new EventEmitter<string>();
}
