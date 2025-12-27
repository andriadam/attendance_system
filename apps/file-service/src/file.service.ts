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

  constructor(private configService: ConfigService) {
    this.uploadPath =
      this.configService.get<string>('UPLOAD_PATH') || './uploads';

    // Ensure upload directory exists
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<{ url: string; filename: string }> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const baseUrl = this.configService.get<string>('FILE_SERVICE_URL') ||
                    `http://localhost:${this.configService.get<string>('FILE_SERVICE_PORT') || 3004}`;

    return {
      url: `${baseUrl}/uploads/${file.filename}`,
      filename: file.filename,
    };
  }

  async uploadMultipleFiles(
    files: Express.Multer.File[],
  ): Promise<{ url: string; filename: string }[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    return files.map((file) => {
      const baseUrl = this.configService.get<string>('FILE_SERVICE_URL') ||
                      `http://localhost:${this.configService.get<string>('FILE_SERVICE_PORT') || 3004}`;

      return {
        url: `${baseUrl}/uploads/${file.filename}`,
        filename: file.filename,
      };
    });
  }

  async deleteFile(filename: string): Promise<void> {
    const filePath = path.join(this.uploadPath, filename);

    // Check if file exists
    const exists = await existsAsync(filePath);
    if (!exists) {
      throw new NotFoundException('File not found');
    }

    // Delete file
    await unlinkAsync(filePath);
  }

  async getFile(filename: string): Promise<string> {
    const filePath = path.join(this.uploadPath, filename);

    // Check if file exists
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
    const baseUrl = this.configService.get<string>('FILE_SERVICE_URL') ||
                    `http://localhost:${this.configService.get<string>('FILE_SERVICE_PORT') || 3004}`;

    return `${baseUrl}/uploads/${filename}`;
  }
}