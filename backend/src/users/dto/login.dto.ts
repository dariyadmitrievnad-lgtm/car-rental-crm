import { Transform } from 'class-transformer';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Введите корректный email' })
  email: string;

  @IsString({ message: 'Укажите пароль' })
  @MinLength(6, { message: 'Пароль должен содержать не менее 6 символов' })
  password: string;
}
