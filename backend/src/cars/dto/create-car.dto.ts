import { Transform } from 'class-transformer';
import { IsInt, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';

export const PLATE_REGEX = /^[АВЕКМНОРСТУХ]\d{3}[АВЕКМНОРСТУХ]{2}\d{2,3}$/;
export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export class CreateCarDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Укажите марку автомобиля' })
  @MinLength(1, { message: 'Укажите марку автомобиля' })
  @MaxLength(30, { message: 'Марка не должна превышать 30 символов' })
  brand: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Укажите модель автомобиля' })
  @MinLength(1, { message: 'Укажите модель автомобиля' })
  @MaxLength(30, { message: 'Модель не должна превышать 30 символов' })
  model: string;

  @IsInt({ message: 'Укажите корректный год выпуска' })
  @Min(2000, { message: 'Год выпуска должен быть не меньше 2000' })
  @Max(new Date().getFullYear(), { message: 'Год выпуска не может быть больше текущего' })
  year: number;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString({ message: 'Укажите госномер' })
  @Matches(PLATE_REGEX, { message: 'Некорректный формат госномера' })
  plateNumber: string;

  @IsInt({ message: 'Укажите корректную стоимость за сутки' })
  @Min(1, { message: 'Стоимость за сутки должна быть больше 0' })
  @Max(100000, { message: 'Стоимость за сутки не должна превышать 100 000 ₽' })
  pricePerDay: number;
}
