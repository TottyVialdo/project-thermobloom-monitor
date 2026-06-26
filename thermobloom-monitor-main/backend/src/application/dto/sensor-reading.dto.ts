import { IsNumber, IsOptional, IsString, Min, Max } from 'class-validator';

export class CreateSensorReadingDto {
  @IsNumber()
  @Min(-50)
  @Max(100)
  temperature!: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  humidity!: number;

  @IsOptional()
  @IsString()
  deviceId?: string;

  @IsOptional()
  @IsString()
  location?: string;
}

export class SensorReadingResponseDto {
  id!: string;
  temperature!: number;
  humidity!: number;
  deviceId?: string;
  location?: string;
  timestamp!: Date;
}

export class SensorStatsDto {
  min!: number;
  max!: number;
  avg!: number;
  minH!: number;
  maxH!: number;
  avgH!: number;
}
