import { Component, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../shared/services/auth.service';
import { CarsService } from '../../shared/services/cars.service';
import { Car, CarFormData, RentalFormData } from '../../shared/interfaces/car';
import { extractServerError } from '../../shared/constants';
import { CarForm } from '../../components/car-form/car-form';
import { RentalForm } from '../../components/rental-form/rental-form';
import { RenterDetails } from '../../components/renter-details/renter-details';

@Component({ selector: 'crm-dashboard', templateUrl: './dashboard.html', standalone: false })
export class Dashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly carsService = inject(CarsService);
  @ViewChild(CarForm) carForm!: CarForm;
  @ViewChild(RentalForm) rentalForm!: RentalForm;
  @ViewChild(RenterDetails) renterDetails?: RenterDetails;
  @ViewChild('deleteDialog') deleteDialog!: ElementRef<HTMLDialogElement>;
  readonly isStaff = this.auth.isStaff;
  readonly isAdmin = this.auth.isAdmin;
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
  selectedCar: Car | null = null;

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

  openCarForm(car: Car | null = null): void {
    if (!this.isStaff()) return;
    this.formError.set('');
    this.carForm.open(car);
  }

  openRentForm(car: Car | null = null): void {
    this.formError.set('');
    this.rentalForm.open(car);
  }

  openRenterDetails(car: Car): void {
    if (!this.isStaff() || car.status !== 'rented') return;
    this.renterDetails?.open(car);
  }

  saveCar(data: CarFormData): void {
    if (this.saving() || !this.isStaff()) return;
    if (!data.values.brand || !data.values.model) {
      this.formError.set('Укажите марку и модель автомобиля.');
      return;
    }
    if (
      this.cars().some((car) => car.id !== data.id && car.plateNumber === data.values.plateNumber)
    ) {
      this.formError.set('Автомобиль с таким госномером уже есть в списке.');
      return;
    }
    this.saving.set(true);
    this.formError.set('');
    const oldCar = this.cars().find((car) => car.id === data.id);
    const request = oldCar
      ? this.carsService.updateCar(oldCar.id, data.values)
      : this.carsService.createCar(data.values);
    request.subscribe({
      next: (car) => {
        this.cars.update((cars) =>
          oldCar ? cars.map((item) => (item.id === car.id ? car : item)) : [...cars, car],
        );
        this.carForm.close();
        this.saving.set(false);
        this.showNotice(oldCar ? 'Изменения сохранены.' : 'Автомобиль добавлен в автопарк.');
      },
      error: (err: unknown) => this.showFormError(err),
    });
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
          this.replaceCar(updated);
          this.rentalForm.close();
          this.showNotice('Аренда оформлена. Автомобиль отмечен как выданный.');
        },
        error: (err: unknown) => this.showFormError(err),
      });
  }

  returnCar(car: Car): void {
    if (this.saving() || !this.isStaff()) return;
    this.saving.set(true);
    this.actionError.set('');
    this.carsService.returnCar(car.id).subscribe({
      next: (updated) => {
        this.replaceCar(updated);
        this.showNotice('Автомобиль возвращён в автопарк.');
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.actionError.set(extractServerError(err));
      },
    });
  }

  openDeleteForm(car: Car): void {
    if (car.status === 'rented' || !this.isAdmin()) return;
    this.selectedCar = car;
    this.formError.set('');
    this.deleteDialog.nativeElement.showModal();
  }

  deleteCar(): void {
    if (!this.selectedCar || this.selectedCar.status === 'rented' || this.saving() || !this.isAdmin())
      return;
    const id = this.selectedCar.id;
    this.saving.set(true);
    this.formError.set('');
    this.carsService.deleteCar(id).subscribe({
      next: () => {
        this.cars.update((cars) => cars.filter((car) => car.id !== id));
        this.saving.set(false);
        this.deleteDialog.nativeElement.close();
        this.showNotice('Автомобиль удалён из автопарка.');
      },
      error: (err: unknown) => this.showFormError(err),
    });
  }

  private showNotice(text: string): void {
    clearTimeout(this.noticeTimer);
    this.notice.set(text);
    this.noticeTimer = setTimeout(() => this.notice.set(''), 5000);
  }

  private replaceCar(car: Car): void {
    this.cars.update((cars) => cars.map((item) => (item.id === car.id ? car : item)));
    this.saving.set(false);
  }

  private showFormError(err: unknown): void {
    this.saving.set(false);
    this.formError.set(extractServerError(err));
  }
}
