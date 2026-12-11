import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../constants';
import { Car, CarDraft, UpdateCarPayload } from '../interfaces/car';

@Injectable({ providedIn: 'root' })
export class CarsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/cars`;

  getCars(): Observable<Car[]> {
    return this.http.get<Car[]>(this.url);
  }

  createCar(car: CarDraft): Observable<Car> {
    return this.http.post<Car>(this.url, car);
  }

  updateCar(id: string, car: UpdateCarPayload): Observable<Car> {
    return this.http.put<Car>(`${this.url}/${id}`, car);
  }

  deleteCar(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
