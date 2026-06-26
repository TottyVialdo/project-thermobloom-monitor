import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SensorController } from './infrastructure/http/sensor.controller';
import { HealthController } from './infrastructure/http/health.controller';
import { SensorService } from './application/services/sensor.service';
import { SensorReading } from './domain/entities/sensor-reading.entity';
import { GlobalExceptionsFilter } from './infrastructure/filters/global-exceptions.filter';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'thermobloom.db',
      entities: [SensorReading],
      synchronize: true,
      logging: false,
    }),
    TypeOrmModule.forFeature([SensorReading]),
  ],
  controllers: [SensorController, HealthController],
  providers: [SensorService, GlobalExceptionsFilter],
})
export class AppModule {}
