import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UserRole } from '../database/models';
import type { AuthenticatedRequest } from './auth.guard';

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

export const CurrentUserId = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
  return request.userId;
});

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return {
      id: request.userId ?? '',
      role: request.userRole ?? 'client',
    };
  },
);
