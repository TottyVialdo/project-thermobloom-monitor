import { Controller, Get, Post, Body, UseFilters, Query, HttpCode, HttpStatus, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiQuery } from '@nestjs/swagger';
import { SensorService } from '../../application/services/sensor.service';
import { CreateSensorReadingDto } from '../../application/dto/sensor-reading.dto';
import { GlobalExceptionsFilter } from '../filters/global-exceptions.filter';
import { Response } from 'express';

@Controller('sensor')
@UseFilters(GlobalExceptionsFilter)
export class SensorController {
  // Remove the duplicate getRoot() method - it's now in HealthController
  constructor(private readonly sensorService: SensorService) {}

  @Get()
  @ApiOperation({ summary: 'Root endpoint - API info' })
  @ApiResponse({ status: 200, description: 'API information' })
  getRoot() {
    return {
      name: 'ThermoBloom API',
      version: '1.0.0',
      status: 'running',
      endpoints: {
        docs: '/api/docs',
        sensor: '/api/sensor',
        web: '/api/sensor/web',
        mobile: '/api/sensor/mobile',
      },
      message: 'Welcome to ThermoBloom API! Visit /api/docs for Swagger documentation.',
    };
  }

  @Post('reading')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create sensor reading (ESP32 endpoint)' })
  @ApiBody({ type: CreateSensorReadingDto })
  @ApiResponse({ status: 201, description: 'Reading created successfully' })
  async createReading(@Body() dto: CreateSensorReadingDto) {
    return this.sensorService.createReading(dto);
  }

  @Get('latest')
  @ApiOperation({ summary: 'Get latest sensor reading' })
  @ApiResponse({ status: 200, description: 'Latest reading retrieved' })
  @ApiResponse({ status: 404, description: 'No readings found' })
  async getLatest() {
    const reading = await this.sensorService.getLatestReading();
    if (!reading) {
      throw new Error('No readings found');
    }
    return reading;
  }

  @Get('history')
  @ApiOperation({ summary: 'Get sensor history' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'History retrieved' })
  async getHistory(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 48;
    return this.sensorService.getReadings(limitNum);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get sensor statistics' })
  @ApiResponse({ status: 200, description: 'Stats calculated' })
  async getStats() {
    return this.sensorService.getStats();
  }

  // BFF Endpoints
  @Get('web')
  @ApiOperation({ summary: 'Web BFF - Get full payload for desktop' })
  @ApiResponse({ status: 200, description: 'Web payload retrieved' })
  async getWebPayload() {
    return this.sensorService.getWebPayload();
  }

  @Get('mobile')
  @ApiOperation({ summary: 'Mobile BFF - Get simplified payload for mobile' })
  @ApiResponse({ status: 200, description: 'Mobile payload retrieved' })
  async getMobilePayload() {
    return this.sensorService.getMobilePayload();
  }
}