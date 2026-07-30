// =============================================================================
// KairoshiPortfolio — Auth Service
// =============================================================================

import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '@/config/database';
import {
  InvalidCredentialsException,
  ResourceAlreadyExistsException,
} from '@/common/exceptions';
import { JwtPayload } from '@/common/interfaces';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { TokenResponseDto } from './dto/token.dto';

const REFRESH_PREFIX = 'refresh:';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  // ── Register ───────────────────────────────────────────────────────────────
  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) throw new ResourceAlreadyExistsException('User', 'email');

    const hashed = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: { email: dto.email, password: hashed, role: dto.role },
      select: { id: true, email: true, role: true, createdAt: true },
    });
    return user;
  }

  // ── Login ──────────────────────────────────────────────────────────────────
  async login(dto: LoginDto): Promise<TokenResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) throw new InvalidCredentialsException();

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new InvalidCredentialsException();

    const tokens = await this.generateTokens({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    // Store refresh token in Redis (TTL 30 days)
    await this.cacheManager.set(
      `${REFRESH_PREFIX}${user.id}`,
      tokens.refreshToken,
      THIRTY_DAYS_MS,
    );

    return tokens;
  }

  // ── Refresh Token ──────────────────────────────────────────────────────────
  async refreshToken(refreshToken: string): Promise<TokenResponseDto> {
    let payload: JwtPayload;
    try {
      payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const stored = await this.cacheManager.get<string>(
      `${REFRESH_PREFIX}${payload.sub}`,
    );
    if (!stored || stored !== refreshToken) {
      throw new UnauthorizedException('Refresh token expired or revoked');
    }

    const tokens = await this.generateTokens({
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
    });

    // Rotate: replace old refresh token
    await this.cacheManager.set(
      `${REFRESH_PREFIX}${payload.sub}`,
      tokens.refreshToken,
      THIRTY_DAYS_MS,
    );

    return tokens;
  }

  // ── Logout ─────────────────────────────────────────────────────────────────
  async logout(userId: string): Promise<void> {
    await this.cacheManager.del(`${REFRESH_PREFIX}${userId}`);
  }

  // ── Get Profile ────────────────────────────────────────────────────────────
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, role: true, createdAt: true, updatedAt: true },
    });
    if (!user) throw new UnauthorizedException('User not found');
    return user;
  }

  // ── Update Profile ─────────────────────────────────────────────────────────
  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found');

    if (dto.password) {
      if (!dto.currentPassword) {
        throw new BadRequestException('Current password is required to set new password');
      }
      const valid = await bcrypt.compare(dto.currentPassword, user.password);
      if (!valid) throw new BadRequestException('Current password is incorrect');
    }

    const data: Record<string, any> = {};
    if (dto.email && dto.email !== user.email) {
      const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (exists) throw new ResourceAlreadyExistsException('User', 'email');
      data.email = dto.email;
    }
    if (dto.password) {
      data.password = await bcrypt.hash(dto.password, 12);
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, email: true, role: true, updatedAt: true },
    });
    return updated;
  }

  // ── Generate Tokens ────────────────────────────────────────────────────────
  private async generateTokens(payload: JwtPayload): Promise<TokenResponseDto> {
    const expiresIn = this.configService.get<string>('jwt.expiresIn', '7d');
    const refreshExpiresIn = this.configService.get<string>('jwt.refreshExpiresIn', '30d');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.secret'),
        expiresIn,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: refreshExpiresIn,
      }),
    ]);

    return { accessToken, refreshToken, expiresIn };
  }
}
