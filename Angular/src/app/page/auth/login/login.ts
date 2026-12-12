import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth.service';
import { UsersService } from '../../../shared/services/users.service';
import { extractServerError } from '../../../shared/constants';

@Component({ selector: 'crm-login', templateUrl: './login.html', standalone: false })
export class Login {
  private readonly usersService = inject(UsersService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly registered = inject(ActivatedRoute).snapshot.queryParamMap.has('registered');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly demoAccounts = [
    { role: 'Администратор', email: 'admin@example.com', password: 'admin123' },
    { role: 'Менеджер', email: 'manager@example.com', password: 'manager123' },
  ];
  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
  });

  fillDemo(email: string, password: string): void {
    this.error.set('');
    this.form.patchValue({ email, password });
    this.form.markAllAsTouched();
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading()) return;
    const { email, password } = this.form.getRawValue();
    this.error.set('');
    this.loading.set(true);
    this.usersService
      .login({ email: email.trim().toLowerCase(), password })
      .subscribe({
        next: (user) => {
          this.loading.set(false);
          this.auth.setSession(user);
          void this.router.navigate(['/']);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          if (err instanceof HttpErrorResponse && err.status === 401) {
            this.error.set('Неверный email или пароль. Проверьте введённые данные.');
            return;
          }
          this.error.set(extractServerError(err));
        },
      });
  }
}
