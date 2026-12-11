import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  signal,
} from '@angular/core';
import { NgForm } from '@angular/forms';
import { Car, RentalFormData } from '../../shared/interfaces/car';

const LICENSE_REGEX = /^\d{2}\s?\d{2}\s?\d{6}$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{10,20}$/;

@Component({ selector: 'crm-rental-form', templateUrl: './rental-form.html', standalone: false })
export class RentalForm {
  @Input() availableCars: Car[] = [];
  @Input() defaultRenterName = '';
  @Input() saving = false;
  @Input() error = '';
  @Output() save = new EventEmitter<RentalFormData>();
  @ViewChild('rentDialog') dialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('rentForm') form!: NgForm;
  readonly today = this.getToday();
  readonly validationError = signal('');
  readonly licensePattern = '^\\d{2}\\s?\\d{2}\\s?\\d{6}$';
  readonly phonePattern = '^\\+?[0-9\\s\\-()]{10,20}$';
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
    this.dialog.nativeElement.showModal();
  }

  close(): void {
    this.dialog.nativeElement.close();
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || !this.rent.carId || this.saving) return;

    const renterName = this.rent.renterName.trim();
    const driverLicense = this.rent.driverLicense.trim();
    const drivingExperience = Number(this.rent.drivingExperience);
    const renterPhone = this.rent.renterPhone.trim();

    if (renterName.length < 2) {
      this.validationError.set('Укажите имя и фамилию водителя.');
      return;
    }
    if (!LICENSE_REGEX.test(driverLicense)) {
      this.validationError.set('Проверьте номер водительского удостоверения (10 цифр).');
      return;
    }
    if (!Number.isInteger(drivingExperience) || drivingExperience < 1 || drivingExperience > 70) {
      this.validationError.set('Стаж вождения должен быть не менее 1 года.');
      return;
    }
    if (!PHONE_REGEX.test(renterPhone)) {
      this.validationError.set('Укажите корректный контактный телефон.');
      return;
    }
    if (this.rent.returnDate < this.today) {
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
