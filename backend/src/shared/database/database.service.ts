import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { CarDbRecord, UserDbRecord } from './models';

@Injectable()
export class DatabaseService {
  private readonly baseUrl = process.env.JSON_SERVER_URL ?? 'http://localhost:3001';

  async getUserById(id: string): Promise<UserDbRecord | null> {
    return this.requestOrNull<UserDbRecord>(`/users/${encodeURIComponent(id)}`);
  }

  async getUserByEmail(email: string): Promise<UserDbRecord | null> {
    const users = await this.request<UserDbRecord[]>(`/users?email=${encodeURIComponent(email)}`);
    return users[0] ?? null;
  }

  async createUser(record: UserDbRecord): Promise<UserDbRecord> {
    return this.request<UserDbRecord>('/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
  }

  async getCars(): Promise<CarDbRecord[]> {
    return this.request<CarDbRecord[]>('/cars');
  }

  async getCarById(id: string): Promise<CarDbRecord | null> {
    return this.requestOrNull<CarDbRecord>(`/cars/${encodeURIComponent(id)}`);
  }

  async createCar(record: CarDbRecord): Promise<CarDbRecord> {
    return this.request<CarDbRecord>('/cars', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
  }

  async updateCar(id: string, record: CarDbRecord): Promise<CarDbRecord> {
    return this.request<CarDbRecord>(`/cars/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
  }

  async deleteCar(id: string): Promise<void> {
    await this.request<void>(`/cars/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  private async requestOrNull<T>(path: string): Promise<T | null> {
    const response = await this.fetchDatabase(path);
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new BadGatewayException('Ошибка при обращении к базе данных');
    }
    return (await response.json()) as T;
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await this.fetchDatabase(path, init);
    if (!response.ok) {
      throw new BadGatewayException('Ошибка при обращении к базе данных');
    }
    if (response.status === 204) {
      return undefined as T;
    }
    const text = await response.text();
    if (!text) {
      return undefined as T;
    }
    return JSON.parse(text) as T;
  }

  private async fetchDatabase(path: string, init?: RequestInit): Promise<Response> {
    try {
      return await fetch(`${this.baseUrl}${path}`, init);
    } catch {
      throw new ServiceUnavailableException('База данных недоступна');
    }
  }
}
