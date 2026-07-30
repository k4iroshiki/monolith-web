// =============================================================================
// KairoshiPortfolio — Contact Service
// =============================================================================

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/config/database';
import { ResponseHelper } from '@/common/response';
import { ResourceNotFoundException } from '@/common/exceptions';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactStatusDto } from './dto/update-contact-status.dto';
import { ContactQueryDto } from './dto/contact-query.dto';
import { ContactStatus } from '@prisma/client';

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ── Submit contact form (public) ───────────────────────────────────────────
  async submit(dto: CreateContactDto, ip?: string, userAgent?: string) {
    this.logger.log(`New contact submission from ${dto.email}`);

    const contact = await this.prisma.contact.create({
      data: {
        name: dto.name,
        email: dto.email,
        subject: dto.subject,
        message: dto.message,
        ipAddress: ip,
        userAgent: userAgent,
        status: ContactStatus.UNREAD,
      },
    });

    this.logger.log(`Contact created with id: ${contact.id}`);
    return ResponseHelper.created(contact, 'Message sent successfully');
  }

  // ── Get all contacts (admin, paginated) ────────────────────────────────────
  async findAll(query: ContactQueryDto & Required<{ page: number; limit: number; search: string; sortBy: string; sortOrder: 'asc' | 'desc' }>) {
    const { page, limit, search, sortBy, sortOrder, status } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { subject: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.contact.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.contact.count({ where }),
    ]);

    const meta = ResponseHelper.buildPaginationMeta(total, page, limit);
    return ResponseHelper.paginated(data, meta);
  }

  // ── Get one contact by id (admin) ──────────────────────────────────────────
  async findOne(id: string) {
    const contact = await this.prisma.contact.findUnique({ where: { id } });

    if (!contact) {
      throw new ResourceNotFoundException('Contact', id);
    }

    return ResponseHelper.success(contact);
  }

  // ── Update contact status (admin) ──────────────────────────────────────────
  async updateStatus(id: string, dto: UpdateContactStatusDto) {
    const existing = await this.prisma.contact.findUnique({ where: { id } });

    if (!existing) {
      throw new ResourceNotFoundException('Contact', id);
    }

    const updated = await this.prisma.contact.update({
      where: { id },
      data: { status: dto.status },
    });

    return ResponseHelper.success(updated, 'Contact status updated successfully');
  }

  // ── Delete contact (admin) ─────────────────────────────────────────────────
  async delete(id: string) {
    const existing = await this.prisma.contact.findUnique({ where: { id } });

    if (!existing) {
      throw new ResourceNotFoundException('Contact', id);
    }

    await this.prisma.contact.delete({ where: { id } });

    return ResponseHelper.success(null, 'Contact deleted successfully');
  }

  // ── Get stats (admin) ──────────────────────────────────────────────────────
  async getStats() {
    const [unread, read, replied, archived, total] = await Promise.all([
      this.prisma.contact.count({ where: { status: ContactStatus.UNREAD } }),
      this.prisma.contact.count({ where: { status: ContactStatus.READ } }),
      this.prisma.contact.count({ where: { status: ContactStatus.REPLIED } }),
      this.prisma.contact.count({ where: { status: ContactStatus.ARCHIVED } }),
      this.prisma.contact.count(),
    ]);

    return ResponseHelper.success({
      total,
      byStatus: {
        unread,
        read,
        replied,
        archived,
      },
    });
  }
}
