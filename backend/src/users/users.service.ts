import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import type { Response } from 'express';
import { SESSION_COOKIE, SESSION_DURATION_SECONDS } from '../shared/auth/auth.constants';
import { hashPassword, verifyPassword } from '../shared/auth/password.util';
import { DatabaseService } from '../shared/database/database.service';
import type { UserDbRecord, UserRole } from '../shared/database/models';
import type { CreateUserDto } from './dto/create-user.dto';
import type { LoginDto } from './dto/login.dto';

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}

  async getMe(userId: string): Promise<SafeUser> {
    const user = await this.databaseService.getUserById(userId);
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }
    return this.toSafeUser(user);
  }

  async isEmailAvailable(email: string): Promise<boolean> {
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      return false;
    }
    const existing = await this.databaseService.getUserByEmail(normalized);
    return !existing;
  }

  async register(dto: CreateUserDto): Promise<SafeUser> {
    const existing = await this.databaseService.getUserByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Аккаунт с таким email уже существует');
    }

    const user: UserDbRecord = {
      id: randomUUID(),
      name: dto.name,
      email: dto.email,
      passwordHash: await hashPassword(dto.password),
      role: 'client',
    };

    const created = await this.databaseService.createUser(user);
    return this.toSafeUser(created);
  }

  async login(dto: LoginDto, response: Response): Promise<SafeUser> {
    const user = await this.databaseService.getUserByEmail(dto.email);
    if (!user || !(await verifyPassword(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    const token = this.jwtService.sign({ sub: user.id, role: user.role });
    response.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.isSecureCookie(),
      path: '/',
      maxAge: SESSION_DURATION_SECONDS * 1000,
    });

    return this.toSafeUser(user);
  }

  logout(response: Response): void {
    response.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.isSecureCookie(),
      path: '/',
    });
  }

  private isSecureCookie(): boolean {
    if (process.env.COOKIE_SECURE !== undefined) {
      return process.env.COOKIE_SECURE === 'true';
    }
    return process.env.NODE_ENV === 'production';
  }

  private toSafeUser(user: UserDbRecord): SafeUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }
}
