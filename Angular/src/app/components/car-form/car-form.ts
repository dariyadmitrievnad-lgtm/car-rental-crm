import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Car, CarDraft, CarFormData } from '../../shared/interfaces/car';
import { PLATE_PATTERN } from '../../shared/constants';

@Component({ selector: 'crm-car-form', templateUrl: './car-form.html', standalone: false })
export class CarForm {
  @Input() saving = false;
  @Input() error = '';
  @Output() save = new EventEmitter<CarFormData>();
  @ViewChild('carDialog') dialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('carForm') form!: NgForm;
  readonly currentYear = new Date().getFullYear();
  readonly platePattern = PLATE_PATTERN;
  selectedCar: Car | null = null;
  draft: CarDraft = this.emptyDraft();

  open(car: Car | null = null): void {
    this.selectedCar = car;
    this.draft = car
      ? {
          brand: car.brand,
          model: car.model,
          year: car.year,
          plateNumber: car.plateNumber,
          pricePerDay: car.pricePerDay,
        }
      : this.emptyDraft();
    this.form.resetForm(this.draft);
    this.dialog.nativeElement.showModal();
  }

  close(): void {
    this.dialog.nativeElement.close();
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || this.saving) return;
    this.save.emit({
      id: this.selectedCar?.id ?? null,
      values: {
        brand: this.draft.brand.trim(),
        model: this.draft.model.trim(),
        year: Number(this.draft.year),
        plateNumber: this.draft.plateNumber.trim().toUpperCase(),
        pricePerDay: Number(this.draft.pricePerDay),
      },
    });
  }

  private emptyDraft(): CarDraft {
    return { brand: '', model: '', year: this.currentYear, plateNumber: '', pricePerDay: 2000 };
  }
}
