import { Transform } from 'class-transformer';
import { IsIn, IsString, MaxLength } from 'class-validator';
import type { CarStatus } from '../../shared/database/models';
import { CreateCarDto } from './create-car.dto';

export class UpdateCarDto extends CreateCarDto {
  @IsIn(['available', 'rented'], { message: 'Некорректный статус автомобиля' })
  status: CarStatus;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Укажите имя клиента' })
  @MaxLength(60, { message: 'Имя клиента не должно превышать 60 символов' })
  renterName: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Укажите дату возврата' })
  @MaxLength(10, { message: 'Некорректный формат даты возврата' })
  returnDate: string;
}
