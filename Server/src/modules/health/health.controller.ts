// =============================================================================
// KairoshiPortfolio — Health Controller
// =============================================================================

import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { HealthService } from './health.service';
import { Public } from '@/decorators';
import { ResponseHelper } from '@/common/response';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Server health status' })
  getHealth() {
    return ResponseHelper.success(this.healthService.getStatus());
  }

  @Get('db')
  @Public()
  @ApiOperation({ summary: 'Database connectivity check' })
  async checkDb() {
    const result = await this.healthService.checkDatabase();
    return ResponseHelper.success(result);
  }

  @Get('redis')
  @Public()
  @ApiOperation({ summary: 'Redis connectivity check' })
  async checkRedis() {
    const result = await this.healthService.checkRedis();
    return ResponseHelper.success(result);
  }
}
