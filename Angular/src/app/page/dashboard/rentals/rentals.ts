import { Component, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../shared/services/auth.service';
import { CarsService } from '../../../shared/services/cars.service';
import { Car, RentalFormData } from '../../../shared/interfaces/car';
import { extractServerError } from '../../../shared/constants';
import { RentalForm } from '../../../components/rental-form/rental-form';
import { RenterDetails } from '../../../components/renter-details/renter-details';

@Component({ selector: 'crm-rentals', templateUrl: './rentals.html', standalone: false })
export class Rentals implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly carsService = inject(CarsService);
  @ViewChild(RentalForm) rentalForm?: RentalForm;
  @ViewChild(RenterDetails) renterDetails?: RenterDetails;
  readonly isStaff = this.auth.isStaff;
  readonly currentUser = this.auth.currentUser;
  readonly cars = signal<Car[]>([]);
  readonly availableCars = computed(() =>
    this.cars().filter((car) => car.status === 'available'),
  );
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly notice = signal('');
  readonly loadError = signal('');
  readonly formError = signal('');
  readonly actionError = signal('');
  private noticeTimer?: ReturnType<typeof setTimeout>;
  readonly rentedCars = computed(() => {
    const rented = this.cars().filter((car) => car.status === 'rented');
    if (this.isStaff()) {
      return rented;
    }
    const userId = this.currentUser()?.id;
    return rented.filter((car) => car.renterUserId === userId);
  });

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

  openRentForm(): void {
    this.formError.set('');
    this.rentalForm?.open(null);
  }

  saveRent(data: RentalFormData): void {
    const car = this.cars().find((item) => item.id === data.id);
    if (!car || this.saving()) return;
    this.saving.set(true);
    this.formError.set('');
    this.carsService
      .rentCar(car.id, {
        renterName: data.renterName,
        driverLicense: data.driverLicense,
        drivingExperience: data.drivingExperience,
        renterPhone: data.renterPhone,
        returnDate: data.returnDate,
      })
      .subscribe({
        next: (updated) => {
          this.cars.update((cars) => cars.map((item) => (item.id === updated.id ? updated : item)));
          this.saving.set(false);
          this.rentalForm?.close();
          this.showNotice('Аренда оформлена. Автомобиль отмечен как выданный.');
        },
        error: (err: unknown) => {
          this.saving.set(false);
          this.formError.set(extractServerError(err));
        },
      });
  }

  openRenterDetails(car: Car): void {
    if (!this.isStaff() || car.status !== 'rented') return;
    this.renterDetails?.open(car);
  }

  returnCar(car: Car): void {
    if (this.saving() || !this.isStaff()) return;
    this.saving.set(true);
    this.actionError.set('');
    this.carsService.returnCar(car.id).subscribe({
      next: (updated) => {
        this.cars.update((cars) => cars.map((item) => (item.id === updated.id ? updated : item)));
        this.saving.set(false);
        this.showNotice('Автомобиль возвращён в автопарк.');
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.actionError.set(extractServerError(err));
      },
    });
  }

  private showNotice(text: string): void {
    clearTimeout(this.noticeTimer);
    this.notice.set(text);
    this.noticeTimer = setTimeout(() => this.notice.set(''), 5000);
  }
}
