import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../constants';
import {
  EmailCheckResponse,
  LoginRequest,
  RegisterRequest,
  SessionUser,
} from '../interfaces/user';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/users`;

  checkEmail(email: string): Observable<EmailCheckResponse> {
    return this.http.get<EmailCheckResponse>(`${this.url}/check-email`, { params: { email } });
  }

  createUser(user: RegisterRequest): Observable<SessionUser> {
    return this.http.post<SessionUser>(this.url, user);
  }

  login(credentials: LoginRequest): Observable<SessionUser> {
    return this.http.post<SessionUser>(`${this.url}/login`, credentials);
  }

  getMe(): Observable<SessionUser> {
    return this.http.get<SessionUser>(`${this.url}/me`);
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.url}/logout`, {});
  }
}
