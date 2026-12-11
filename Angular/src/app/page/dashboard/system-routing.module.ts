import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { System } from './system';
import { Dashboard } from './dashboard';
import { Rentals } from './rentals/rentals';
import { authGuard } from '../../shared/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: System,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', component: Dashboard, title: 'Автопарк · АвтоПрокат' },
      { path: 'rentals', component: Rentals, title: 'Аренды · АвтоПрокат' },
    ],
  },
];
@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class SystemRoutingModule {}
