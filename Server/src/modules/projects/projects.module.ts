import { Module } from '@nestjs/common';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { UploadModule } from '../upload/upload.module';
import { PrismaService } from '@/config/database';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule, UploadModule],
  controllers: [ProjectsController],
  providers: [ProjectsService, PrismaService],
  exports: [ProjectsService],
})
export class ProjectsModule {}
