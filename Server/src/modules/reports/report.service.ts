// =============================================================================
// KairoshiPortfolio — Report Service
// =============================================================================

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/config/database';
import { ResponseHelper } from '@/common/response';
import { ResourceNotFoundException } from '@/common/exceptions';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { ReportQueryDto } from './dto/report-query.dto';
import { ReportStatus, ReportType } from '@prisma/client';

@Injectable()
export class ReportService {
  private readonly logger = new Logger(ReportService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ── Submit report (public) ─────────────────────────────────────────────────
  async submit(dto: CreateReportDto, ip?: string, userAgent?: string) {
    this.logger.log(`New report submission: type=${dto.type}`);

    const report = await this.prisma.report.create({
      data: {
        type: dto.type,
        description: dto.description, // stored as-is (markdown string)
        url: dto.url,
        ipAddress: ip,
        userAgent: userAgent,
        status: ReportStatus.PENDING,
      },
    });

    this.logger.log(`Report created with id: ${report.id}`);
    return ResponseHelper.created(report, 'Report submitted successfully');
  }

  // ── Get all reports (admin, paginated) ─────────────────────────────────────
  async findAll(query: ReportQueryDto & Required<{ page: number; limit: number; search: string; sortBy: string; sortOrder: 'asc' | 'desc' }>) {
    const { page, limit, sortBy, sortOrder, status, type } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    const [data, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.report.count({ where }),
    ]);

    const meta = ResponseHelper.buildPaginationMeta(total, page, limit);
    return ResponseHelper.paginated(data, meta);
  }

  // ── Get one report by id (admin) ───────────────────────────────────────────
  async findOne(id: string) {
    const report = await this.prisma.report.findUnique({ where: { id } });

    if (!report) {
      throw new ResourceNotFoundException('Report', id);
    }

    // description is returned as-is (markdown string)
    return ResponseHelper.success(report);
  }

  // ── Update report (admin) ──────────────────────────────────────────────────
  async update(id: string, dto: UpdateReportDto) {
    const existing = await this.prisma.report.findUnique({ where: { id } });

    if (!existing) {
      throw new ResourceNotFoundException('Report', id);
    }

    const updated = await this.prisma.report.update({
      where: { id },
      data: {
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.description !== undefined && { description: dto.description }),
      },
    });

    return ResponseHelper.success(updated, 'Report updated successfully');
  }

  // ── Delete report (admin) ──────────────────────────────────────────────────
  async delete(id: string) {
    const existing = await this.prisma.report.findUnique({ where: { id } });

    if (!existing) {
      throw new ResourceNotFoundException('Report', id);
    }

    await this.prisma.report.delete({ where: { id } });

    return ResponseHelper.success(null, 'Report deleted successfully');
  }

  // ── Resolve report (admin) ─────────────────────────────────────────────────
  async resolve(id: string) {
    const existing = await this.prisma.report.findUnique({ where: { id } });

    if (!existing) {
      throw new ResourceNotFoundException('Report', id);
    }

    const resolved = await this.prisma.report.update({
      where: { id },
      data: {
        status: ReportStatus.RESOLVED,
        resolvedAt: new Date(),
      },
    });

    return ResponseHelper.success(resolved, 'Report resolved successfully');
  }

  // ── Get stats (admin) ──────────────────────────────────────────────────────
  async getStats() {
    const [
      pending,
      inProgress,
      resolved,
      dismissed,
      totalByStatus,
      bug,
      content,
      spam,
      other,
      totalByType,
    ] = await Promise.all([
      this.prisma.report.count({ where: { status: ReportStatus.PENDING } }),
      this.prisma.report.count({ where: { status: ReportStatus.IN_PROGRESS } }),
      this.prisma.report.count({ where: { status: ReportStatus.RESOLVED } }),
      this.prisma.report.count({ where: { status: ReportStatus.DISMISSED } }),
      this.prisma.report.count(),
      this.prisma.report.count({ where: { type: ReportType.BUG } }),
      this.prisma.report.count({ where: { type: ReportType.CONTENT } }),
      this.prisma.report.count({ where: { type: ReportType.SPAM } }),
      this.prisma.report.count({ where: { type: ReportType.OTHER } }),
      this.prisma.report.count(),
    ]);

    return ResponseHelper.success({
      total: totalByStatus,
      byStatus: {
        pending,
        inProgress,
        resolved,
        dismissed,
      },
      byType: {
        bug,
        content,
        spam,
        other,
        total: totalByType,
      },
    });
  }
}
