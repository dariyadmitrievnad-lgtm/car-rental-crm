import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_URL } from '../constants';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const isApiRequest = API_URL ? req.url.startsWith(API_URL) : req.url.startsWith('/');
  if (!isApiRequest) {
    return next(req);
  }

  const auth = inject(AuthService);
  const router = inject(Router);
  const authorizedReq = req.clone({ withCredentials: true });

  return next(authorizedReq).pipe(
    catchError((err: unknown) => {
      if (
        err instanceof HttpErrorResponse &&
        err.status === 401 &&
        !req.url.endsWith('/users/login') &&
        !req.url.endsWith('/users/me')
      ) {
        auth.clearSession();
        void router.navigate(['/auth/login']);
      }
      return throwError(() => err);
    }),
  );
};
