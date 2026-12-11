import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../shared/database/database.service';
import type { CarDbRecord } from '../shared/database/models';
import { CreateCarDto, DATE_REGEX } from './dto/create-car.dto';
import type { UpdateCarDto } from './dto/update-car.dto';

@Injectable()
export class CarsService {
  constructor(private readonly databaseService: DatabaseService) {}

  getAll(): Promise<CarDbRecord[]> {
    return this.databaseService.getCars();
  }

  async create(dto: CreateCarDto): Promise<CarDbRecord> {
    const cars = await this.databaseService.getCars();
    if (cars.some((car) => car.plateNumber === dto.plateNumber)) {
      throw new ConflictException('Автомобиль с таким госномером уже есть в списке.');
    }

    const car: CarDbRecord = {
      id: randomUUID(),
      brand: dto.brand,
      model: dto.model,
      year: dto.year,
      plateNumber: dto.plateNumber,
      pricePerDay: dto.pricePerDay,
      status: 'available',
      renterName: '',
      returnDate: '',
    };

    return this.databaseService.createCar(car);
  }

  async update(id: string, dto: UpdateCarDto): Promise<CarDbRecord> {
    const cars = await this.databaseService.getCars();
    const existing = cars.find((car) => car.id === id);
    if (!existing) {
      throw new NotFoundException('Автомобиль не найден.');
    }

    if (cars.some((car) => car.id !== id && car.plateNumber === dto.plateNumber)) {
      throw new ConflictException('Автомобиль с таким госномером уже есть в списке.');
    }

    let renterName = '';
    let returnDate = '';
    if (dto.status === 'rented') {
      if (dto.renterName.length < 2 || !DATE_REGEX.test(dto.returnDate)) {
        throw new BadRequestException('Укажите имя клиента и корректную дату возврата.');
      }
      renterName = dto.renterName;
      returnDate = dto.returnDate;
    }

    const updated: CarDbRecord = {
      id: existing.id,
      brand: dto.brand,
      model: dto.model,
      year: dto.year,
      plateNumber: dto.plateNumber,
      pricePerDay: dto.pricePerDay,
      status: dto.status,
      renterName,
      returnDate,
    };

    return this.databaseService.updateCar(id, updated);
  }

  async remove(id: string): Promise<void> {
    const existing = await this.databaseService.getCarById(id);
    if (!existing) {
      throw new NotFoundException('Автомобиль не найден.');
    }
    if (existing.status === 'rented') {
      throw new BadRequestException('Сначала верните автомобиль из аренды.');
    }

    await this.databaseService.deleteCar(id);
  }
}
