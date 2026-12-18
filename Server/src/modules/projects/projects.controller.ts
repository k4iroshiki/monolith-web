// =============================================================================
// KairoshiPortfolio — Projects Controller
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
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectQueryDto } from './dto/project-query.dto';
import { JwtAuthGuard } from '@/guards';
import { ApiPaginationQuery, Public } from '@/decorators';
import { PaginationPipe } from '@/pipes';

@ApiTags('Projects')
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  // ─────────────────────────────────────────────────────────────────────────
  // PUBLIC ENDPOINTS
  // ─────────────────────────────────────────────────────────────────────────

  @Get()
  @Public()
  @ApiOperation({ summary: 'List all published projects' })
  @ApiPaginationQuery()
  findAll(@Query(PaginationPipe) query: ProjectQueryDto) {
    return this.projectsService.findAll(query as any);
  }

  // GET /projects/stats — statistik proyek; harus di atas :slug agar path
  // literal tidak tertelan route param
  @Get('stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Project statistics by status' })
  getStats() {
    return this.projectsService.getStats();
  }

  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Get a published project by slug' })
  @ApiParam({ name: 'slug' })
  findOne(@Param('slug') slug: string) {
    return this.projectsService.findOne(slug);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // ADMIN ENDPOINTS
  // ─────────────────────────────────────────────────────────────────────────

  @Post('admin')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Create project' })
  create(@Body() dto: CreateProjectDto) {
    return this.projectsService.create(dto);
  }

  @Get('admin/list')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] List all projects (any status)' })
  @ApiPaginationQuery()
  findAllAdmin(@Query(PaginationPipe) query: ProjectQueryDto) {
    return this.projectsService.findAllAdmin(query as any);
  }

  @Post('admin/reorder')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Batch reorder projects' })
  reorder(@Body() body: { items: { id: string; order: number }[] }) {
    return this.projectsService.reorder(body.items);
  }

  @Get('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Get project by ID (any status)' })
  @ApiParam({ name: 'id' })
  findOneAdmin(@Param('id') id: string) {
    return this.projectsService.findOneAdmin(id);
  }

  @Put('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Update project' })
  @ApiParam({ name: 'id' })
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projectsService.update(id, dto);
  }

  @Patch('admin/:id/toggle-featured')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Toggle featured status' })
  @ApiParam({ name: 'id' })
  toggleFeatured(@Param('id') id: string) {
    return this.projectsService.toggleFeatured(id);
  }

  @Delete('admin/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Delete project + Cloudinary images' })
  @ApiParam({ name: 'id' })
  delete(@Param('id') id: string) {
    return this.projectsService.delete(id);
  }
}
