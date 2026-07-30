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

  onModuleInit(): void {
    cloudinary.config({
      cloud_name: this.configService.get<string>('cloudinary.cloudName'),
      api_key: this.configService.get<string>('cloudinary.apiKey'),
      api_secret: this.configService.get<string>('cloudinary.apiSecret'),
    });
    this.logger.log('Cloudinary configured');
  }

  // ── Upload single image ────────────────────────────────────────────────────
  async uploadImage(
    file: Express.Multer.File,
    folder = 'portfolio',
  ): Promise<UploadResponseDto> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { quality: 'auto', fetch_format: 'auto' },
          ],
        },
        (error: any, result: UploadApiResponse) => {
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
