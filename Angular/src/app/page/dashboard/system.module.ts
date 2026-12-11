import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { SystemRoutingModule } from './system-routing.module';
import { Dashboard } from './dashboard';
import { Header } from '../../components/header/header';
import { FleetSummary } from '../../components/fleet-summary/fleet-summary';
import { CarList } from '../../components/car-list/car-list';
import { CarForm } from '../../components/car-form/car-form';
import { RentalForm } from '../../components/rental-form/rental-form';
import { RenterDetails } from '../../components/renter-details/renter-details';
import { System } from './system';
import { Rentals } from './rentals/rentals';

@NgModule({
  declarations: [
    System,
    Dashboard,
    Rentals,
    Header,
    FleetSummary,
    CarList,
    CarForm,
    RentalForm,
    RenterDetails,
  ],
  imports: [SharedModule, SystemRoutingModule],
})
export class SystemModule {}
