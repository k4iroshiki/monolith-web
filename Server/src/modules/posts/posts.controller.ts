// =============================================================================
// KairoshiPortfolio — Posts Controller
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
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-posts.dto';
import { UpdatePostDto } from './dto/update-posts.dto';
import { ForkPostDto } from './dto/fork-post.dto';
import { PostQueryDto } from './dto/post-query.dto';
import { JwtAuthGuard } from '@/guards';
import { ApiPaginationQuery, Public } from '@/decorators';
import { PaginationPipe } from '@/pipes';

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  // ── Public endpoints ──────────────────────────────────────────────────────

  // GET /posts — daftar artikel publik (ACTIVE/ONGOING/RESOLVED)
  @Get()
  @Public()
  @ApiOperation({ summary: 'List published articles (Blog)' })
  @ApiPaginationQuery()
  findAll(@Query(PaginationPipe) query: PostQueryDto) {
    return this.postsService.findAllPublic(query as any);
  }

  // GET /posts/:slug — detail artikel publik
  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Get published article by slug (Blog)' })
  @ApiParam({ name: 'slug', example: 'building-monorepo-npm-workspaces' })
  findBySlug(@Param('slug') slug: string) {
    return this.postsService.findBySlug(slug);
  }

  // ── Admin endpoints ───────────────────────────────────────────────────────

  // POST /posts — buat artikel baru
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Create new article' })
  create(@Body() dto: CreatePostDto) {
    return this.postsService.create(dto);
  }

  // GET /posts/admin/all — semua artikel (semua status)
  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] List all articles including drafts' })
  @ApiPaginationQuery()
  findAllAdmin(@Query(PaginationPipe) query: PostQueryDto) {
    return this.postsService.findAllAdmin(query as any);
  }

  // GET /posts/admin/stats — statistik artikel (harus di atas admin/:slug agar
  // tidak tertelan route param)
  @Get('admin/stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Post statistics by status and category' })
  getStats() {
    return this.postsService.getStats();
  }

  // GET /posts/admin/:slug — detail artikel (semua status)
  @Get('admin/:slug')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Get article by slug (any status)' })
  @ApiParam({ name: 'slug' })
  findBySlugAdmin(@Param('slug') slug: string) {
    return this.postsService.findBySlugAdmin(slug);
  }

  // POST /posts/admin/:slug/fork — buat versi bahasa baru dari artikel yang ada
  @Post('admin/:slug/fork')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Fork article into a new language version' })
  @ApiParam({ name: 'slug' })
  forkPost(@Param('slug') slug: string, @Body() dto: ForkPostDto) {
    return this.postsService.forkPost(slug, dto);
  }

  // PATCH /posts/admin/:slug — update artikel
  @Patch('admin/:slug')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Update article' })
  @ApiParam({ name: 'slug' })
  update(@Param('slug') slug: string, @Body() dto: UpdatePostDto) {
    return this.postsService.update(slug, dto);
  }

  // DELETE /posts/admin/:slug — hapus artikel
  @Delete('admin/:slug')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '[Admin] Delete article' })
  @ApiParam({ name: 'slug' })
  delete(@Param('slug') slug: string) {
    return this.postsService.delete(slug);
  }
}
