// =============================================================================
// KairoshiPortfolio — Swagger Config
// =============================================================================

import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication, apiPrefix: string): void {
  const config = new DocumentBuilder()
    .setTitle('KairoshiPortfolio API')
    .setDescription(
      'REST API for KairoshiPortfolio — High-Performance Proxy Terminal',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter JWT token',
        in: 'header',
      },
      'access-token',
    )
    .addTag('Auth', 'Authentication & Authorization')
    .addTag('Projects', 'Project management')
    .addTag('Contact', 'Contact form')
    .addTag('Reports', 'Bug & content reports')
    .addTag('Upload', 'Image upload via Cloudinary')
    .addTag('Health', 'Health check')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
    customSiteTitle: 'KairoshiPortfolio API Docs',
  });
}
