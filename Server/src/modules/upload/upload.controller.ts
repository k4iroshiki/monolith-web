// =============================================================================
// KairoshiPortfolio — Upload Controller
// =============================================================================

import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { CloudinaryService } from './upload.service';
import { UploadResponseDto } from './dto/upload.dto';
import { JwtAuthGuard } from '@/guards';
import { Roles } from '@/decorators';
import { ResponseHelper } from '@/common/response';

const imageFileFilter = (_req: any, file: Express.Multer.File, cb: any) => {
  if (!file.mimetype.match(/^image\/(jpeg|jpg|png|webp|gif|svg\+xml)$/)) {
    return cb(new Error('Only image files are allowed'), false);
  }
  cb(null, true);
};

const multerOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: imageFileFilter,
};

@ApiTags('Upload')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('upload')
export class UploadController {
  constructor(private readonly cloudinaryService: CloudinaryService) {}

  // ── POST /upload/image ─────────────────────────────────────────────────────
  @Post('image')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file', multerOptions))
  @ApiOperation({ summary: 'Upload single image to Cloudinary' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, type: UploadResponseDto })
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    const result = await this.cloudinaryService.uploadImage(
      file,
      'portfolio/uploads',
    );
    return ResponseHelper.created(result, 'Image uploaded successfully');
  }

  // ── POST /upload/images ────────────────────────────────────────────────────
  @Post('images')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('files', 10, multerOptions))
  @ApiOperation({ summary: 'Upload multiple images (max 10)' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, type: [UploadResponseDto] })
  async uploadImages(@UploadedFiles() files: Express.Multer.File[]) {
    const results = await this.cloudinaryService.uploadImages(
      files,
      'portfolio/uploads',
    );
    return ResponseHelper.created(results, `${results.length} images uploaded`);
  }

  // ── DELETE /upload/:publicId ───────────────────────────────────────────────
  @Delete('*publicId')
  @HttpCode(HttpStatus.OK)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Delete image from Cloudinary (admin)' })
  @ApiParam({ name: 'publicId', description: 'Cloudinary public ID' })
  @ApiResponse({ status: 200 })
  async deleteImage(@Param('publicId') publicId: string) {
    await this.cloudinaryService.deleteImage(publicId);
    return ResponseHelper.success(null, 'Image deleted');
  }
}
