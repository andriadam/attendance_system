import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { FileModule } from './file.module';
import * as express from 'express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(FileModule);

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  });

  // Serve static files from uploads directory
  app.use('/uploads', express.static(join(__dirname, '..', 'uploads')));

  const port = process.env.FILE_SERVICE_PORT || 3004;
  await app.listen(port);
  console.log(`File Service is running on: http://localhost:${port}`);
}
bootstrap();