import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SensorReading } from '../../domain/entities/sensor-reading.entity';
import { CreateSensorReadingDto, SensorReadingResponseDto, SensorStatsDto } from '../dto/sensor-reading.dto';

@Injectable()
export class SensorService {
  constructor(
    @InjectRepository(SensorReading)
    private readonly readingRepository: Repository<SensorReading>,
  ) {}

  async createReading(dto: CreateSensorReadingDto): Promise<SensorReadingResponseDto> {
    const reading = this.readingRepository.create({
      temperature: dto.temperature,
      humidity: dto.humidity,
      deviceId: dto.deviceId || 'ESP32-DHT22',
      location: dto.location || 'Greenhouse Utama',
    });

    const saved = await this.readingRepository.save(reading);
    return this.mapToResponse(saved);
  }

  async getLatestReading(): Promise<SensorReadingResponseDto | null> {
    const reading = await this.readingRepository.find({
      order: { timestamp: 'DESC' },
      take: 1,
    });

    return reading.length > 0 ? this.mapToResponse(reading[0]) : null;
  }

  async getReadings(limit: number = 48): Promise<SensorReadingResponseDto[]> {
    const readings = await this.readingRepository.find({
      order: { timestamp: 'DESC' },
      take: limit,
    });

    return readings.map(r => this.mapToResponse(r));
  }

  async getStats(): Promise<SensorStatsDto> {
    const readings = await this.readingRepository.find({
      order: { timestamp: 'ASC' },
    });

    if (readings.length === 0) {
      return {
        min: 0,
        max: 0,
        avg: 0,
        minH: 0,
        maxH: 0,
        avgH: 0,
      };
    }

    const temps = readings.map(r => r.temperature);
    const hums = readings.map(r => r.humidity);

    return {
      min: Math.min(...temps),
      max: Math.max(...temps),
      avg: +(temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1),
      minH: Math.min(...hums),
      maxH: Math.max(...hums),
      avgH: +(hums.reduce((a, b) => a + b, 0) / hums.length).toFixed(1),
    };
  }

  async getWebPayload(): Promise<any> {
    const latest = await this.getLatestReading();
    const history = await this.getReadings(48);
    const stats = await this.getStats();

    if (!latest) {
      throw new NotFoundException('Belum ada data sensor');
    }

    return {
      source: 'web',
      current: latest,
      history: history.reverse(),
      stats,
      device: {
        id: latest.deviceId || 'TB-001',
        location: latest.location || 'Greenhouse Utama',
        uptimeHours: 128,
      },
    };
  }

  async getMobilePayload(): Promise<any> {
    const latest = await this.getLatestReading();
    const recent = await this.getReadings(5);

    if (!latest) {
      throw new NotFoundException('Belum ada data sensor');
    }

    return {
      source: 'mobile',
      current: latest,
      recent: recent.reverse(),
      device: {
        id: latest.deviceId || 'TB-001',
        location: latest.location || 'Greenhouse Utama',
      },
    };
  }

  private mapToResponse(reading: SensorReading): SensorReadingResponseDto {
    return {
      id: reading.id,
      temperature: reading.temperature,
      humidity: reading.humidity,
      deviceId: reading.deviceId,
      location: reading.location,
      timestamp: reading.timestamp,
    };
  }
}