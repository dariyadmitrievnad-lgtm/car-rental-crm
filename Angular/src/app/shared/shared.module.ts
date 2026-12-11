import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MainInput } from './components/main-input/main-input';
import { Button } from './components/button/button';
import { Select } from './components/select/select';
import { DropdownDirective } from './directives/dropdown.directive';
import { CarStatusPipe } from './pipes/car-status.pipe';

@NgModule({
  declarations: [MainInput, Button, Select, DropdownDirective, CarStatusPipe],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MainInput,
    Button,
    Select,
    DropdownDirective,
    CarStatusPipe,
  ],
})
export class SharedModule {}
