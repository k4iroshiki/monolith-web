// =============================================================================
// KairoshiPortfolio — Contact Controller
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
  Req,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';

import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactStatusDto } from './dto/update-contact-status.dto';
import { ContactQueryDto } from './dto/contact-query.dto';
import { JwtAuthGuard, RolesGuard } from '@/guards';
import { Public, Roles, ApiPaginationQuery } from '@/decorators';
import { PaginationPipe } from '@/pipes';

@ApiTags('Contact')
@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  // ── POST /contact — Submit contact form (public) ───────────────────────────
  @Post()
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { ttl: 60000, limit: 3 } })
  @ApiOperation({ summary: 'Submit a contact form message' })
  @ApiResponse({ status: 201, description: 'Message sent successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 429, description: 'Too many requests' })
  async submit(@Body() dto: CreateContactDto, @Req() req: Request) {
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      undefined;
    const userAgent = req.headers['user-agent'] || undefined;
    return this.contactService.submit(dto, ip, userAgent);
  }

  // ── GET /contact — Get all contacts (admin, paginated) ─────────────────────
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth('access-token')
  @ApiPaginationQuery()
  @UsePipes(PaginationPipe)
  @ApiOperation({ summary: 'Get all contact submissions (admin)' })
  @ApiResponse({ status: 200, description: 'Paginated list of contacts' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(@Query() query: ContactQueryDto) {
    return this.contactService.findAll(query as any);
  }

  // ── GET /contact/stats — Get contact stats (admin) ─────────────────────────
  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get contact statistics (admin)' })
  @ApiResponse({ status: 200, description: 'Contact statistics by status' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getStats() {
    return this.contactService.getStats();
  }

  // ── GET /contact/:id — Get one contact (admin) ─────────────────────────────
  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get a contact submission by ID (admin)' })
  @ApiParam({ name: 'id', description: 'Contact ID (cuid)' })
  @ApiResponse({ status: 200, description: 'Contact found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Contact not found' })
  async findOne(@Param('id') id: string) {
    return this.contactService.findOne(id);
  }

  // ── PATCH /contact/:id/status — Update contact status (admin) ─────────────
  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update contact status (admin)' })
  @ApiParam({ name: 'id', description: 'Contact ID (cuid)' })
  @ApiResponse({ status: 200, description: 'Contact status updated' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Contact not found' })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateContactStatusDto,
  ) {
    return this.contactService.updateStatus(id, dto);
  }

  // ── DELETE /contact/:id — Delete contact (admin) ───────────────────────────
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Delete a contact submission (admin)' })
  @ApiParam({ name: 'id', description: 'Contact ID (cuid)' })
  @ApiResponse({ status: 200, description: 'Contact deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Contact not found' })
  async delete(@Param('id') id: string) {
    return this.contactService.delete(id);
  }
}
