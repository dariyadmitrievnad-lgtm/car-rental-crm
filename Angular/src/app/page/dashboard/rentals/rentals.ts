import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CarsService } from '../../../shared/services/cars.service';
import { Car } from '../../../shared/interfaces/car';
import { extractServerError } from '../../../shared/constants';

@Component({ selector: 'crm-rentals', templateUrl: './rentals.html', standalone: false })
export class Rentals implements OnInit {
  private readonly carsService = inject(CarsService);
  readonly cars = signal<Car[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal('');
  readonly actionError = signal('');
  readonly rentedCars = computed(() => this.cars().filter((car) => car.status === 'rented'));

  ngOnInit(): void {
    this.loadCars();
  }

  loadCars(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.carsService.getCars().subscribe({
      next: (cars) => {
        this.cars.set(cars);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loadError.set(extractServerError(err));
        this.loading.set(false);
      },
    });
  }

  returnCar(car: Car): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.actionError.set('');
    this.carsService
      .updateCar(car.id, {
        brand: car.brand,
        model: car.model,
        year: car.year,
        plateNumber: car.plateNumber,
        pricePerDay: car.pricePerDay,
        status: 'available',
        renterName: '',
        returnDate: '',
      })
      .subscribe({
        next: (updated) => {
          this.cars.update((cars) => cars.map((item) => (item.id === updated.id ? updated : item)));
          this.saving.set(false);
        },
        error: (err: unknown) => {
          this.saving.set(false);
          this.actionError.set(extractServerError(err));
        },
      });
  }
}
