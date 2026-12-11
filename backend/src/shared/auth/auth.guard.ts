import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { UserRole } from '../database/models';
import { SESSION_COOKIE } from './auth.constants';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userRole?: UserRole;
}

function isValidRole(role: unknown): role is UserRole {
  return role === 'admin' || role === 'manager' || role === 'client';
}

function readCookieFromHeader(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader) {
    return undefined;
  }
  const prefix = `${name}=`;
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return undefined;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Войдите в аккаунт');
    }

    let payload: { sub?: unknown; role?: unknown };
    try {
      payload = this.jwtService.verify<{ sub?: unknown; role?: unknown }>(token, {
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Сессия истекла или недействительна');
    }

    if (typeof payload?.sub !== 'string' || !payload.sub || !isValidRole(payload.role)) {
      throw new UnauthorizedException('Некорректный токен');
    }

    request.userId = payload.sub;
    request.userRole = payload.role;
    return true;
  }

  private extractToken(request: Request): string | undefined {
    const authorization = request.headers.authorization;
    if (authorization?.startsWith('Bearer ')) {
      return authorization.slice(7).trim();
    }

    const cookies = (request as Request & { cookies?: Record<string, unknown> }).cookies;
    if (cookies && typeof cookies[SESSION_COOKIE] === 'string') {
      return cookies[SESSION_COOKIE];
    }

    return readCookieFromHeader(request.headers.cookie, SESSION_COOKIE);
  }
}
