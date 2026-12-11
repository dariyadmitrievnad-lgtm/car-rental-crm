import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { getJwtSecret, SESSION_DURATION_SECONDS } from '../shared/auth/auth.constants';
import { AuthGuard } from '../shared/auth/auth.guard';
import { RolesGuard } from '../shared/auth/roles.guard';
import { DatabaseModule } from '../shared/database/database.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    DatabaseModule,
    JwtModule.register({
      secret: getJwtSecret(),
      signOptions: {
        algorithm: 'HS256',
        expiresIn: SESSION_DURATION_SECONDS,
      },
    }),
  ],
  controllers: [UsersController],
  providers: [UsersService, AuthGuard, RolesGuard],
  exports: [JwtModule, AuthGuard, RolesGuard],
})
export class UsersModule {}
