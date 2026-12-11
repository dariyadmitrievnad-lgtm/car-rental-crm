export type UserRole = 'admin' | 'manager' | 'client';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface EmailCheckResponse {
  available: boolean;
}
