// =============================================================================
// KairoshiPortfolio — Series Controller
// =============================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { SeriesService } from './series.service';
import { CreateSeriesDto } from './dto/create-series.dto';
import { UpdateSeriesDto } from './dto/update-series.dto';
import { SeriesQueryDto } from './dto/series-query.dto';
import { ReorderSeriesDto } from './dto/reorder-series.dto';
import { JwtAuthGuard } from '@/guards';
import { ApiPaginationQuery, Public } from '@/decorators';
import { PaginationPipe } from '@/pipes';

@ApiTags('Series')
@Controller('series')
export class SeriesController {
  constructor(private readonly seriesService: SeriesService) {}

  // ── Public endpoints (Blog) ────────────────────────────────────────────────

  // GET /series — list series publik
  @Get()
  @Public()
  @ApiOperation({ summary: 'List published series / case studies (Blog)' })
  @ApiPaginationQuery()
  findAll(@Query(PaginationPipe) query: SeriesQueryDto) {
    return this.seriesService.findAllPublic(query as any);
  }

  // GET /series/:slug — detail series publik beserta parts
  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Get published series detail by slug with all parts (Blog)' })
  @ApiParam({ name: 'slug', example: 'building-production-monorepo' })
  findBySlug(@Param('slug') slug: string) {
    return this.seriesService.findBySlug(slug);
  }

  // ── Admin endpoints ────────────────────────────────────────────────────────

  // POST /series — buat series baru
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Create new series / playlist' })
  create(@Body() dto: CreateSeriesDto) {
    return this.seriesService.create(dto);
  }

  // GET /series/admin/all — semua series admin
  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] List all series including drafts' })
  @ApiPaginationQuery()
  findAllAdmin(@Query(PaginationPipe) query: SeriesQueryDto) {
    return this.seriesService.findAllAdmin(query as any);
  }

  // GET /series/admin/:id — detail series admin by ID
  @Get('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Get series detail by ID' })
  @ApiParam({ name: 'id' })
  findByIdAdmin(@Param('id') id: string) {
    return this.seriesService.findByIdAdmin(id);
  }

  // PATCH /series/admin/:id — update series
  @Patch('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Update series' })
  @ApiParam({ name: 'id' })
  update(@Param('id') id: string, @Body() dto: UpdateSeriesDto) {
    return this.seriesService.update(id, dto);
  }

  // PUT /series/admin/:id/reorder — reorder parts dalam series
  @Put('admin/:id/reorder')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Reorder posts inside a series' })
  @ApiParam({ name: 'id' })
  reorder(@Param('id') id: string, @Body() dto: ReorderSeriesDto) {
    return this.seriesService.reorder(id, dto);
  }

  // DELETE /series/admin/:id — hapus series
  @Delete('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Delete series' })
  @ApiParam({ name: 'id' })
  delete(@Param('id') id: string) {
    return this.seriesService.delete(id);
  }
}
