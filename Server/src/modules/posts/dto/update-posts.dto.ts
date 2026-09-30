// =============================================================================
// KairoshiPortfolio — Update Post DTO
// =============================================================================

import { PartialType } from '@nestjs/swagger';
import { CreatePostDto } from './create-posts.dto';

// Semua field dari CreatePostDto menjadi optional saat update
export class UpdatePostDto extends PartialType(CreatePostDto) {}
