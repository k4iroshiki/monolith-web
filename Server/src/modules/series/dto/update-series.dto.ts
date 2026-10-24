// =============================================================================
// KairoshiPortfolio — Update Series DTO
// =============================================================================

import { PartialType } from '@nestjs/swagger';
import { CreateSeriesDto } from './create-series.dto';

export class UpdateSeriesDto extends PartialType(CreateSeriesDto) {}
