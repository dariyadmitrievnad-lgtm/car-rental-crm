import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Car } from '../../shared/interfaces/car';

@Component({ selector: 'crm-car-list', templateUrl: './car-list.html', standalone: false })
export class CarList {
  @Input() cars: Car[] = [];
  @Input() saving = false;
  @Input() loading = false;
  @Input() canManage = false;
  @Input() canDelete = false;
  @Input() currentUserId = '';
  @Output() edit = new EventEmitter<Car>();
  @Output() rent = new EventEmitter<Car>();
  @Output() returned = new EventEmitter<Car>();
  @Output() viewRenter = new EventEmitter<Car>();
  @Output() deleteClick = new EventEmitter<Car>();
  search = '';
  statusFilter = '';
  readonly statusOptions = [
    { value: '', label: 'Все статусы' },
    { value: 'available', label: 'Свободен' },
    { value: 'rented', label: 'В аренде' },
  ];

  get filteredCars(): Car[] {
    const query = this.search.trim().toLowerCase();
    return this.cars.filter(
      (car) =>
        `${car.brand} ${car.model} ${car.plateNumber}`.toLowerCase().includes(query) &&
        (!this.statusFilter || car.status === this.statusFilter),
    );
  }
}
