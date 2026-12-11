import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../shared/auth/auth.guard';
import { CurrentUser, type AuthenticatedUser } from '../shared/auth/current-user.decorator';
import { Roles } from '../shared/auth/roles.decorator';
import { RolesGuard } from '../shared/auth/roles.guard';
import { CarsService } from './cars.service';
import { CreateCarDto } from './dto/create-car.dto';
import { RentCarDto } from './dto/rent-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';

@Controller('cars')
@UseGuards(AuthGuard, RolesGuard)
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Get()
  getAll(@CurrentUser() user: AuthenticatedUser) {
    return this.carsService.getAll(user);
  }

  @Post()
  @Roles('admin', 'manager')
  create(@Body() dto: CreateCarDto) {
    return this.carsService.create(dto);
  }

  @Put(':id')
  @Roles('admin', 'manager')
  update(@Param('id') id: string, @Body() dto: UpdateCarDto) {
    return this.carsService.update(id, dto);
  }

  @Post(':id/rent')
  @HttpCode(HttpStatus.OK)
  rent(@Param('id') id: string, @Body() dto: RentCarDto, @CurrentUser() user: AuthenticatedUser) {
    return this.carsService.rent(id, dto, user);
  }

  @Post(':id/return')
  @Roles('admin', 'manager')
  @HttpCode(HttpStatus.OK)
  returnCar(@Param('id') id: string) {
    return this.carsService.returnCar(id);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.carsService.remove(id);
  }
}
