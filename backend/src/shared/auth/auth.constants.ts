export const SESSION_COOKIE = 'access_token';
export const SESSION_DURATION_SECONDS = 60 * 60;
const DEV_JWT_SECRET = 'car-rental-crm-dev-secret-change-in-production';

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production' && !secret) {
    throw new Error('Для запуска в production задайте переменную окружения JWT_SECRET');
  }
  return secret || DEV_JWT_SECRET;
}
