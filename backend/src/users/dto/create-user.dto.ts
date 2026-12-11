import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Укажите имя' })
  @MinLength(2, { message: 'Имя должно содержать не менее 2 символов' })
  @MaxLength(60, { message: 'Имя должно содержать не более 60 символов' })
  name: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Введите корректный email' })
  email: string;

  @IsString({ message: 'Укажите пароль' })
  @MinLength(6, { message: 'Пароль должен содержать не менее 6 символов' })
  @MaxLength(128, { message: 'Пароль слишком длинный' })
  password: string;
}
