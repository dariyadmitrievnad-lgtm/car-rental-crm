import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';

export const API_URL = environment.apiUrl;
export const SERVER_ERROR_TEXT = 'Сервер недоступен. Попробуйте ещё раз немного позже.';
export const PLATE_PATTERN =
  '[АВЕКМНОРСТУХавекмнорстух][0-9]{3}[АВЕКМНОРСТУХавекмнорстух]{2}[0-9]{2,3}';

export function extractServerError(err: unknown, fallback = SERVER_ERROR_TEXT): string {
  if (err instanceof HttpErrorResponse && err.status >= 400 && err.status < 500) {
    const message = (err.error as { message?: string | string[] } | null)?.message;
    if (Array.isArray(message) && message.length > 0) {
      return message.join(' ');
    }
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }
  return fallback;
}
