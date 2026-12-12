import { Component, ElementRef, ViewChild, signal } from '@angular/core';
import { Car } from '../../shared/interfaces/car';

@Component({
  selector: 'crm-renter-details',
  templateUrl: './renter-details.html',
  standalone: false,
})
export class RenterDetails {
  @ViewChild('detailsDialog') dialog!: ElementRef<HTMLDialogElement>;
  readonly car = signal<Car | null>(null);

  open(car: Car): void {
    this.car.set(car);
    this.dialog.nativeElement.showModal();
  }

  close(): void {
    this.dialog.nativeElement.close();
  }

  formatExperience(years: number | null): string {
    if (years === null || years < 0) return '—';
    const mod100 = years % 100;
    if (mod100 >= 11 && mod100 <= 14) return `${years} лет`;
    const mod10 = years % 10;
    if (mod10 === 1) return `${years} год`;
    if (mod10 >= 2 && mod10 <= 4) return `${years} года`;
    return `${years} лет`;
  }
}
