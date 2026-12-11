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

@Component({ selector: 'crm-rental-form', templateUrl: './rental-form.html', standalone: false })
export class RentalForm {
  @Input() saving = false;
  @Input() error = '';
  @Output() save = new EventEmitter<RentalFormData>();
  @ViewChild('rentDialog') dialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('rentForm') form!: NgForm;
  selectedCar: Car | null = null;
  readonly today = this.getToday();
  readonly validationError = signal('');
  rent = { renterName: '', returnDate: this.today };

  open(car: Car): void {
    this.selectedCar = car;
    this.validationError.set('');
    this.rent = { renterName: '', returnDate: this.today };
    this.form.resetForm(this.rent);
    this.dialog.nativeElement.showModal();
  }

  close(): void {
    this.dialog.nativeElement.close();
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || !this.selectedCar || this.saving) return;
    if (this.rent.renterName.trim().length < 2 || this.rent.returnDate < this.today) {
      this.validationError.set(
        'Проверьте имя клиента и дату возврата: она не должна быть в прошлом.',
      );
      return;
    }
    this.validationError.set('');
    this.save.emit({
      id: this.selectedCar.id,
      renterName: this.rent.renterName.trim(),
      returnDate: this.rent.returnDate,
    });
  }

  private getToday(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
