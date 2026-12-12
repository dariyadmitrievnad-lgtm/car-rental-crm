import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { NgForm } from '@angular/forms';
import { Car, RentalFormData } from '../../shared/interfaces/car';

const LICENSE_REGEX = /^[0-9А-ЯЁA-Z\s\-]{6,20}$/i;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

@Component({ selector: 'crm-rental-form', templateUrl: './rental-form.html', standalone: false })
export class RentalForm {
  private readonly cdr = inject(ChangeDetectorRef);
  @Input() availableCars: Car[] = [];
  @Input() defaultRenterName = '';
  @Input() saving = false;
  @Input() error = '';
  @Output() save = new EventEmitter<RentalFormData>();
  @ViewChild('rentDialog') dialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('rentForm') form!: NgForm;
  readonly today = this.getToday();
  readonly validationError = signal('');
  rent = {
    carId: '',
    renterName: '',
    driverLicense: '',
    drivingExperience: 1,
    renterPhone: '',
    returnDate: this.today,
  };

  get selectedCar(): Car | null {
    return this.availableCars.find((car) => car.id === this.rent.carId) ?? null;
  }

  open(car: Car | null = null): void {
    this.validationError.set('');
    this.rent = {
      carId: car?.id ?? this.availableCars[0]?.id ?? '',
      renterName: this.defaultRenterName,
      driverLicense: '',
      drivingExperience: 1,
      renterPhone: '',
      returnDate: this.today,
    };
    this.form.resetForm(this.rent);
    this.cdr.markForCheck();
    this.dialog.nativeElement.showModal();
  }

  close(): void {
    this.dialog.nativeElement.close();
  }

  onSubmit(_form: NgForm): void {
    if (this.saving) return;

    const renterName = this.rent.renterName.trim();
    const driverLicense = this.rent.driverLicense.trim();
    const rawExperience =
      this.rent.drivingExperience === null || this.rent.drivingExperience === undefined
        ? ''
        : String(this.rent.drivingExperience).trim();
    const drivingExperience = rawExperience === '' ? Number.NaN : Number(rawExperience);
    const renterPhone = this.rent.renterPhone.trim();

    if (!this.rent.carId) {
      this.validationError.set('Выберите свободный автомобиль.');
      return;
    }
    if (renterName.length < 2) {
      this.validationError.set('Укажите имя и фамилию водителя (не менее 2 символов).');
      return;
    }
    if (!LICENSE_REGEX.test(driverLicense)) {
      this.validationError.set(
        'Укажите номер водительского удостоверения (6–20 символов, например 77 12 345678).',
      );
      return;
    }
    if (!Number.isInteger(drivingExperience) || drivingExperience < 0 || drivingExperience > 70) {
      this.validationError.set('Укажите стаж вождения от 0 до 70 лет.');
      return;
    }
    if (!PHONE_REGEX.test(renterPhone)) {
      this.validationError.set(
        'Укажите контактный телефон (от 7 до 20 символов, например +7 (999) 123-45-67).',
      );
      return;
    }
    if (!this.rent.returnDate || this.rent.returnDate < this.today) {
      this.validationError.set('Дата возврата не может быть в прошлом.');
      return;
    }

    this.validationError.set('');
    this.save.emit({
      id: this.rent.carId,
      renterName,
      driverLicense,
      drivingExperience,
      renterPhone,
      returnDate: this.rent.returnDate,
    });
  }

  private getToday(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
