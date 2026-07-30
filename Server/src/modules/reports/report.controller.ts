// =============================================================================
// KairoshiPortfolio — Reports Controller
// =============================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Ip,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ReportService } from './report.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { ReportQueryDto } from './dto/report-query.dto';
import { JwtAuthGuard } from '@/guards';
import { ApiPaginationQuery, Public } from '@/decorators';
import { PaginationPipe } from '@/pipes';

@ApiTags('Reports')
@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  // POST /reports — submit (public, strict rate limit: 5 req/min)
  @Post()
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  @ApiOperation({ summary: 'Submit a bug/content report (supports markdown description)' })
  submit(
    @Body() dto: CreateReportDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string,
  ) {
    return this.reportService.submit(dto, ip, userAgent);
  }

  // GET /reports/stats
  @Get('stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Report statistics by status and type' })
  getStats() {
    return this.reportService.getStats();
  }

  // GET /reports
  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] List all reports (paginated)' })
  @ApiPaginationQuery()
  findAll(@Query(PaginationPipe) query: ReportQueryDto) {
    return this.reportService.findAll(query as any);
  }

  // GET /reports/:id
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Get report by ID (description returned as markdown)' })
  @ApiParam({ name: 'id' })
  findOne(@Param('id') id: string) {
    return this.reportService.findOne(id);
  }

  // PATCH /reports/:id
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Update report status or description' })
  @ApiParam({ name: 'id' })
  update(@Param('id') id: string, @Body() dto: UpdateReportDto) {
    return this.reportService.update(id, dto);
  }

  // PATCH /reports/:id/resolve
  @Patch(':id/resolve')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Mark report as resolved' })
  @ApiParam({ name: 'id' })
  resolve(@Param('id') id: string) {
    return this.reportService.resolve(id);
  }

  // DELETE /reports/:id
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Delete report' })
  @ApiParam({ name: 'id' })
  delete(@Param('id') id: string) {
    return this.reportService.delete(id);
  }
}
