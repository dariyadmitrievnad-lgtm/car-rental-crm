import { Component, Input } from '@angular/core';
import { Car } from '../../shared/interfaces/car';
@Component({
  selector: 'crm-fleet-summary',
  templateUrl: './fleet-summary.html',
  standalone: false,
})
export class FleetSummary {
  @Input() cars: Car[] = [];
  get availableCount(): number {
    return this.cars.filter((car) => car.status === 'available').length;
  }
}
