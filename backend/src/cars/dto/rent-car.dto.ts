import { Transform, Type } from 'class-transformer';
import { IsInt, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { DATE_REGEX } from './create-car.dto';

export const DRIVER_LICENSE_REGEX = /^[0-9А-ЯЁA-Z\s\-]{6,20}$/i;
export const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export class RentCarDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Укажите имя и фамилию' })
  @MinLength(2, { message: 'Имя должно содержать не менее 2 символов' })
  @MaxLength(60, { message: 'Имя не должно превышать 60 символов' })
  renterName: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Укажите номер водительского удостоверения' })
  @Matches(DRIVER_LICENSE_REGEX, {
    message: 'Укажите номер водительского удостоверения (6–20 символов, например 77 12 345678).',
  })
  driverLicense: string;

  @Type(() => Number)
  @IsInt({ message: 'Укажите стаж вождения в годах' })
  @Min(0, { message: 'Стаж вождения не может быть отрицательным.' })
  @Max(70, { message: 'Укажите корректный стаж вождения.' })
  drivingExperience: number;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Укажите контактный телефон' })
  @Matches(PHONE_REGEX, { message: 'Укажите корректный номер телефона.' })
  renterPhone: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Укажите дату возврата' })
  @Matches(DATE_REGEX, { message: 'Укажите корректную дату возврата.' })
  returnDate: string;
}
