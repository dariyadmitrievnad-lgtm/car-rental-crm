import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({ selector: 'main-input', templateUrl: './main-input.html', standalone: false })
export class MainInput {
  @Input({ required: true }) control!: FormControl<string>;
  @Input() inputId = '';
  @Input() label = '';
  @Input() type = 'text';
  @Input() placeholder = '';
  @Input() autocomplete = 'off';
  @Input() customError = '';
  @Input() pendingText = '';

  get errorText(): string {
    if (!this.control.touched) return '';
    if (this.customError) return this.customError;
    if (this.control.hasError('required')) return 'Заполните это поле.';
    if (this.control.hasError('email')) return 'Введите корректный email.';
    if (this.control.hasError('minlength'))
      return `Не менее ${this.control.errors?.['minlength'].requiredLength} символов.`;
    if (this.control.hasError('maxlength')) return 'Слишком длинное значение.';
    if (this.control.hasError('emailTaken')) return 'Аккаунт с таким email уже существует.';
    return '';
  }
}
