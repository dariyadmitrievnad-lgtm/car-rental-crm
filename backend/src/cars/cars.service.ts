import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { AuthenticatedUser } from '../shared/auth/current-user.decorator';
import { DatabaseService } from '../shared/database/database.service';
import type { CarDbRecord } from '../shared/database/models';
import { CreateCarDto } from './dto/create-car.dto';
import type { RentCarDto } from './dto/rent-car.dto';
import type { UpdateCarDto } from './dto/update-car.dto';

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

@Injectable()
export class CarsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getAll(user: AuthenticatedUser): Promise<CarDbRecord[]> {
    const cars = await this.databaseService.getCars();
    if (user.role === 'admin' || user.role === 'manager') {
      return cars;
    }

    return cars.map((car) => {
      if (car.status === 'rented' && car.renterUserId !== user.id) {
        return {
          ...car,
          renterUserId: '',
          renterEmail: '',
          renterName: '',
          driverLicense: '',
          drivingExperience: null,
          renterPhone: '',
        };
      }
      return car;
    });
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
      renterUserId: '',
      renterEmail: '',
      renterName: '',
      driverLicense: '',
      drivingExperience: null,
      renterPhone: '',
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

    const updated: CarDbRecord = {
      ...existing,
      brand: dto.brand,
      model: dto.model,
      year: dto.year,
      plateNumber: dto.plateNumber,
      pricePerDay: dto.pricePerDay,
    };

    return this.databaseService.updateCar(id, updated);
  }

  async rent(id: string, dto: RentCarDto, user: AuthenticatedUser): Promise<CarDbRecord> {
    const existing = await this.databaseService.getCarById(id);
    if (!existing) {
      throw new NotFoundException('Автомобиль не найден.');
    }
    if (existing.status === 'rented') {
      throw new ConflictException('Автомобиль уже находится в аренде.');
    }
    if (dto.returnDate < getTodayDateString()) {
      throw new BadRequestException('Дата возврата не может быть в прошлом.');
    }

    const dbUser =
      user.role === 'client' ? await this.databaseService.getUserById(user.id) : null;

    const updated: CarDbRecord = {
      ...existing,
      status: 'rented',
      renterUserId: user.id,
      renterEmail: dbUser?.email ?? '',
      renterName: dto.renterName,
      driverLicense: dto.driverLicense,
      drivingExperience: dto.drivingExperience,
      renterPhone: dto.renterPhone,
      returnDate: dto.returnDate,
    };

    return this.databaseService.updateCar(id, updated);
  }

  async returnCar(id: string): Promise<CarDbRecord> {
    const existing = await this.databaseService.getCarById(id);
    if (!existing) {
      throw new NotFoundException('Автомобиль не найден.');
    }
    if (existing.status !== 'rented') {
      throw new BadRequestException('Автомобиль не находится в аренде.');
    }

    const updated: CarDbRecord = {
      ...existing,
      status: 'available',
      renterUserId: '',
      renterEmail: '',
      renterName: '',
      driverLicense: '',
      drivingExperience: null,
      renterPhone: '',
      returnDate: '',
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
