import { Pipe, PipeTransform } from '@angular/core';
import { CarStatus } from '../interfaces/car';

@Pipe({ name: 'carStatus', standalone: false })
export class CarStatusPipe implements PipeTransform {
  transform(status: CarStatus): string {
    return status === 'available' ? 'Свободен' : 'В аренде';
  }
}
