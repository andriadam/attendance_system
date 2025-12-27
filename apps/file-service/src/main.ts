import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { FileModule } from './file.module';
import * as express from 'express';
import { join } from 'path';
import * as fs from 'fs';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

async function bootstrap() {
  const app = await NestFactory.create(FileModule);

  // Create uploads directory
  const uploadsDir = join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('📁 Created uploads directory:', uploadsDir);
  }

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // IMPORTANT: Enable CORS for File Service
  app.enableCors({
    // origin: ['http://localhost:5173', 'http://localhost:3000'], // Allow frontend and API Gateway
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173', // Allow frontend and API Gateway
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Serve static files
  app.use('/files', express.static(uploadsDir));

  const port = process.env.FILE_SERVICE_PORT || 3004;
  await app.listen(port);
  console.log(`📁 File Service is running on: http://localhost:${port}`);
  console.log(`📁 Uploads directory: ${uploadsDir}`);
  console.log(`📁 CORS enabled for: http://localhost:5173`);
}
bootstrap();