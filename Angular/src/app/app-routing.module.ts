import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ErrorPage } from './page/error/error';

const routes: Routes = [
  { path: '**', component: ErrorPage, title: 'Страница не найдена · АвтоПрокат' },
];

@NgModule({ imports: [RouterModule.forRoot(routes)], exports: [RouterModule] })
export class AppRoutingModule {}
