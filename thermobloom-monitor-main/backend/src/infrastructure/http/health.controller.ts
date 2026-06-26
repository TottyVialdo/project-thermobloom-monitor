import { Controller, Get, UseFilters } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GlobalExceptionsFilter } from '../filters/global-exceptions.filter';

@ApiTags('Health')
@Controller()
@UseFilters(GlobalExceptionsFilter)
export class HealthController {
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

  @Get('health')
  @ApiOperation({ summary: 'Health check' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  getHealth() {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}