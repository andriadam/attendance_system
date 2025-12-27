import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  Res,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { FileService } from './file.service';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('files')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          const filename = `attendance-${uniqueSuffix}${ext}`;
          console.log('💾 Saving file as:', filename);
          callback(null, filename);
        },
      }),
      fileFilter: (req, file, callback) => {
        console.log('🔍 File filter check:', file.mimetype);
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          console.error('❌ Invalid file type:', file.mimetype);
          return callback(new Error('Only image files are allowed!'), false);
        }
        console.log('✅ File type accepted');
        callback(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    console.log('📥 Upload endpoint hit');
    console.log('File received:', file);

    if (!file) {
      console.error('❌ No file in request');
      throw new BadRequestException('No file provided');
    }

    try {
      const result = await this.fileService.uploadFile(file);
      console.log('✅ Upload successful:', result);
      return result;
    } catch (error) {
      console.error('❌ Upload error:', error);
      throw new BadRequestException(error.message);
    }
  }

  @Get(':filename')
  async getFile(@Param('filename') filename: string, @Res() res: Response) {
    console.log('📂 File request:', filename);
    const filePath = await this.fileService.getFile(filename);
    return res.sendFile(filePath);
  }

  @Delete(':filename')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteFile(@Param('filename') filename: string) {
    return this.fileService.deleteFile(filename);
  }
}