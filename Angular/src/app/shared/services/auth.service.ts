import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';
import { SessionUser } from '../interfaces/user';
import { UsersService } from './users.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usersService = inject(UsersService);
  readonly currentUser = signal<SessionUser | null>(null);
  private sessionChecked = false;

  setSession(user: SessionUser): void {
    this.currentUser.set(user);
    this.sessionChecked = true;
  }

  clearSession(): void {
    this.currentUser.set(null);
    this.sessionChecked = true;
  }

  ensureSession(): Observable<boolean> {
    if (this.sessionChecked) {
      return of(this.currentUser() !== null);
    }

    return this.usersService.getMe().pipe(
      tap((user) => this.setSession(user)),
      map(() => true),
      catchError(() => {
        this.clearSession();
        return of(false);
      }),
    );
  }

  logout(): Observable<void> {
    return this.usersService.logout().pipe(
      catchError(() => of(void 0)),
      finalize(() => this.clearSession()),
    );
  }
}
