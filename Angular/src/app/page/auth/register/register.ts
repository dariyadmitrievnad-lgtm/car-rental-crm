import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap, timer } from 'rxjs';
import { UsersService } from '../../../shared/services/users.service';
import { extractServerError } from '../../../shared/constants';

function samePasswords(form: AbstractControl): ValidationErrors | null {
  return form.get('password')?.value === form.get('passwordConfirm')?.value
    ? null
    : { passwordMismatch: true };
}

@Component({ selector: 'crm-register', templateUrl: './register.html', standalone: false })
export class Register {
  private readonly usersService = inject(UsersService);
  private readonly router = inject(Router);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly form = new FormGroup(
    {
      name: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(2), Validators.maxLength(60)],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
        asyncValidators: [this.emailAvailable()],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(6)],
      }),
      passwordConfirm: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      agree: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
    },
    { validators: samePasswords },
  );
  readonly formStatus = toSignal(this.form.statusChanges, { initialValue: this.form.status });

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (!this.form.valid || this.loading()) return;
    const { name, email, password } = this.form.getRawValue();
    if (name.trim().length < 2) {
      this.error.set('Введите имя, не менее двух символов.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.usersService
      .createUser({ name: name.trim(), email: email.trim().toLowerCase(), password })
      .subscribe({
        next: () => this.router.navigate(['/auth/login'], { queryParams: { registered: true } }),
        error: (err: unknown) => {
          this.loading.set(false);
          this.error.set(extractServerError(err));
        },
      });
  }

  // Сервер проверяет занятый email после ухода из поля, ещё до отправки формы.
  private emailAvailable(): AsyncValidatorFn {
    return (control) =>
      timer(300).pipe(
        switchMap(() => this.usersService.checkEmail(String(control.value).trim().toLowerCase())),
        map((res) => (res.available ? null : { emailTaken: true })),
        catchError(() => of(null)),
      );
  }
}
