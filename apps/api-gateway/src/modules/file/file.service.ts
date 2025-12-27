import { Injectable, HttpException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class FileService {
  private fileServiceUrl: string;

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    const host = this.configService.get('FILE_SERVICE_HOST') || 'localhost';
    const port = this.configService.get('FILE_SERVICE_PORT') || 3004;
    this.fileServiceUrl = `http://${host}:${port}`;
  }

  async uploadFile(file: any, token: string) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await firstValueFrom(
        this.httpService.post(`${this.fileServiceUrl}/files/upload`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async deleteFile(filename: string, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.delete(`${this.fileServiceUrl}/files/${filename}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: any) {
    if (error instanceof AxiosError && error.response) {
      throw new HttpException(error.response.data, error.response.status);
    }
    throw error;
  }
}