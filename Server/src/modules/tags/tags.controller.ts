// =============================================================================
// KairoshiPortfolio — Tags Controller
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
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { TagsService, CreateTagDto } from './tags.service';
import { JwtAuthGuard } from '@/guards';
import { Public } from '@/decorators';

@ApiTags('Tags')
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  // GET /tags — semua tag dengan post count (dipakai TagFilter di Blog)
  @Get()
  @Public()
  @ApiOperation({ summary: 'List all tags with post count (Blog)' })
  findAll() {
    return this.tagsService.findAll();
  }

  // POST /tags — buat tag baru
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Create new tag' })
  create(@Body() dto: CreateTagDto) {
    return this.tagsService.create(dto);
  }

  // PATCH /tags/:slug — update tag
  @Patch(':slug')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Update tag' })
  @ApiParam({ name: 'slug', example: 'nextjs' })
  update(@Param('slug') slug: string, @Body() dto: Partial<CreateTagDto>) {
    return this.tagsService.update(slug, dto);
  }

  // DELETE /tags/:slug — hapus tag
  @Delete(':slug')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Delete tag' })
  @ApiParam({ name: 'slug', example: 'nextjs' })
  delete(@Param('slug') slug: string) {
    return this.tagsService.delete(slug);
  }
}
