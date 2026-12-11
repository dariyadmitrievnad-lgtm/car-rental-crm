import { Module } from '@nestjs/common';
import { DatabaseModule } from '../shared/database/database.module';
import { UsersModule } from '../users/users.module';
import { CarsController } from './cars.controller';
import { CarsService } from './cars.service';

@Module({
  imports: [DatabaseModule, UsersModule],
  controllers: [CarsController],
  providers: [CarsService],
})
export class CarsModule {}
