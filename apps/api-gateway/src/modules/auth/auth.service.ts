import { Injectable, HttpException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class AuthService {
  private authServiceUrl: string;

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    const host = this.configService.get('AUTH_SERVICE_HOST') || 'localhost';
    const port = this.configService.get('AUTH_SERVICE_PORT') || 3001;
    this.authServiceUrl = `http://${host}:${port}`;
    console.log(`Auth Service URL: ${this.authServiceUrl}`);
  }

  async login(loginDto: any) {
    try {
      console.log('Forwarding login request to:', `${this.authServiceUrl}/auth/login`);
      const response = await firstValueFrom(
        this.httpService.post(`${this.authServiceUrl}/auth/login`, loginDto),
      );
      return response.data;
    } catch (error) {
      console.error('Auth service error:', error.message);
      this.handleError(error);
    }
  }

  async register(registerDto: any, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.authServiceUrl}/auth/register`,
          registerDto,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getProfile(token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.authServiceUrl}/auth/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async logout(token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.authServiceUrl}/auth/logout`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        ),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: any) {
    if (error instanceof AxiosError && error.response) {
      throw new HttpException(
        error.response.data,
        error.response.status,
      );
    }
    throw error;
  }
}