import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const unlinkAsync = promisify(fs.unlink);
const existsAsync = promisify(fs.exists);

@Injectable()
export class FileService {
  private uploadPath: string;
  private baseUrl: string;

  constructor(private configService: ConfigService) {
    this.uploadPath = this.configService.get<string>('UPLOAD_PATH') || './uploads';

    // Ensure upload directory exists
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
      console.log('📁 Created upload directory:', this.uploadPath);
    }

    const port = this.configService.get<string>('FILE_SERVICE_PORT') || 3004;
    this.baseUrl = `http://localhost:${port}`;

    console.log('📁 File Service Configuration:');
    console.log('  Upload Path:', this.uploadPath);
    console.log('  Base URL:', this.baseUrl);
  }

  async uploadFile(file: Express.Multer.File): Promise<{ url: string; filename: string }> {
    console.log('📤 Upload request received');
    console.log('  File:', file);

    if (!file) {
      console.error('❌ No file provided');
      throw new BadRequestException('No file provided');
    }

    console.log('✅ File received:', file.filename);
    console.log('  Original name:', file.originalname);
    console.log('  Size:', file.size, 'bytes');
    console.log('  Mimetype:', file.mimetype);

    return {
      url: `${this.baseUrl}/files/${file.filename}`,
      filename: file.filename,
    };
  }

  async uploadMultipleFiles(
    files: Express.Multer.File[],
  ): Promise<{ url: string; filename: string }[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    return files.map((file) => ({
      url: `${this.baseUrl}/files/${file.filename}`,
      filename: file.filename,
    }));
  }

  async deleteFile(filename: string): Promise<void> {
    const filePath = path.join(this.uploadPath, filename);

    const exists = await existsAsync(filePath);
    if (!exists) {
      throw new NotFoundException('File not found');
    }

    await unlinkAsync(filePath);
  }

  async getFile(filename: string): Promise<string> {
    const filePath = path.join(this.uploadPath, filename);

    const exists = await existsAsync(filePath);
    if (!exists) {
      throw new NotFoundException('File not found');
    }

    return filePath;
  }

  async listFiles(): Promise<string[]> {
    return new Promise((resolve, reject) => {
      fs.readdir(this.uploadPath, (err, files) => {
        if (err) {
          reject(err);
        } else {
          resolve(files);
        }
      });
    });
  }

  getFileUrl(filename: string): string {
    return `${this.baseUrl}/files/${filename}`;
  }
}