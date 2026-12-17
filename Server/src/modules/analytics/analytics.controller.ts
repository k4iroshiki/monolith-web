// =============================================================================
// KairoshiPortfolio — Analytics Controller
// =============================================================================

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';

import { AnalyticsService } from './analytics.service';
import { RecordVisitDto } from './dto/record-visit.dto';
import { VisitorsQueryDto } from './dto/visitors-query.dto';
import { JwtAuthGuard, RolesGuard } from '@/guards';
import { Public, Roles } from '@/decorators';
import { resolveClientIp } from '@/utils/client-ip';

// Beacon visit dijalankan dari tiap halaman publik — dibatasi per IP agar
// tidak bisa dipakai membanjiri Redis/DB.
const VISIT_THROTTLE = { default: { ttl: 60000, limit: 30 } };

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  // ── POST /analytics/visit — beacon publik (204 ringan, tanpa menunggu DB) ──
  @Post('visit')
  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle(VISIT_THROTTLE)
  @ApiOperation({ summary: 'Record a unique daily visitor beacon (public)' })
  @ApiResponse({ status: 204, description: 'Beacon accepted' })
  @ApiResponse({ status: 429, description: 'Too many requests' })
  recordVisit(@Body() dto: RecordVisitDto, @Req() req: Request): void {
    void this.analyticsService.recordVisitSafe(
      dto.site,
      resolveClientIp(req),
      req.headers['user-agent'] || undefined,
      req.headers.authorization,
    );
  }

  // ── GET /analytics/summary — ringkasan per situs (admin) ────────────────────
  @Get('summary')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Daily visitor summary per site' })
  @ApiResponse({ status: 200, description: 'Summary per site' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getSummary() {
    return this.analyticsService.getSummary();
  }

  // ── GET /analytics/visitors — deret harian per situs (admin) ───────────────
  @Get('visitors')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Daily unique visitor series per site' })
  @ApiResponse({ status: 200, description: 'Zero-filled daily series per site' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getVisitors(@Query() query: VisitorsQueryDto) {
    return this.analyticsService.getVisitorsSeries(query.range);
  }
}
