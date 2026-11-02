// =============================================================================
// KairoshiPortfolio — Cloudinary Service
// =============================================================================

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { UploadResponseDto } from './dto/upload.dto';

@Injectable()
export class CloudinaryService implements OnModuleInit {
  private readonly logger = new Logger(CloudinaryService.name);

  constructor(private readonly configService: ConfigService) {}

  // Upload timeout dalam milidetik (default 120s — lebih longgar dari SDK default 60s)
  private readonly uploadTimeoutMs = 120_000;

  onModuleInit(): void {
    cloudinary.config({
      cloud_name: this.configService.get<string>('cloudinary.cloudName'),
      api_key: this.configService.get<string>('cloudinary.apiKey'),
      api_secret: this.configService.get<string>('cloudinary.apiSecret'),
      // Override SDK default timeout (60s) — beri waktu lebih untuk file besar
      // di koneksi lambat tanpa membuat client menunggu terlalu lama.
      timeout: this.uploadTimeoutMs,
    });
    this.logger.log('Cloudinary configured');
  }

  // ── Upload single image ────────────────────────────────────────────────────
  async uploadImage(
    file: Express.Multer.File,
    folder = 'portfolio',
  ): Promise<UploadResponseDto> {
    return new Promise((resolve, reject) => {
      let settled = false;

      // Safety net: kalau callback tidak pernah dipanggil (mis. network stall),
      // reject setelah uploadTimeoutMs supaya Promise tidak gantung selamanya.
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        uploadStream.destroy(new Error('Cloudinary upload timed out'));
        reject(new Error(`Cloudinary upload timed out after ${this.uploadTimeoutMs}ms`));
      }, this.uploadTimeoutMs);

      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { quality: 'auto', fetch_format: 'auto' },
          ],
        },
        (error: any, result: UploadApiResponse) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);

          if (error) {
            this.logger.error(`Upload failed: ${error.message}`);
            return reject(new Error(`Cloudinary upload failed: ${error.message}`));
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
            format: result.format,
            folder,
          });
        },
      );

      // Tangani stream-level errors (network reset, DNS failure, dll).
      // Tanpa ini, error pada stream tidak memicu callback dan Promise gantung.
      uploadStream.on('error', (streamError: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        this.logger.error(`Stream error during upload: ${streamError.message}`);
        reject(new Error(`Cloudinary stream error: ${streamError.message}`));
      });

      uploadStream.end(file.buffer);
    });
  }

  // ── Upload multiple images ─────────────────────────────────────────────────
  async uploadImages(
    files: Express.Multer.File[],
    folder = 'portfolio',
  ): Promise<UploadResponseDto[]> {
    return Promise.all(files.map((file) => this.uploadImage(file, folder)));
  }

  // ── Delete single image ────────────────────────────────────────────────────
  async deleteImage(publicId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (error: any) {
      this.logger.warn(`Failed to delete image ${publicId}: ${error?.message}`);
    }
  }

  // ── Delete multiple images ─────────────────────────────────────────────────
  async deleteImages(publicIds: string[]): Promise<void> {
    await Promise.allSettled(publicIds.map((id) => this.deleteImage(id)));
  }

  // ── Extract publicId from cloudinary URL ──────────────────────────────────
  extractPublicId(url: string): string | null {
    try {
      // URL format: https://res.cloudinary.com/cloud/image/upload/v123/folder/filename.ext
      const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[^.]+)?$/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }
}
