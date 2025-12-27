import { Injectable, HttpException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class AttendanceService {
  private attendanceServiceUrl: string;

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    const host = this.configService.get('ATTENDANCE_SERVICE_HOST') || 'localhost';
    const port = this.configService.get('ATTENDANCE_SERVICE_PORT') || 3003;
    this.attendanceServiceUrl = `http://${host}:${port}`;
  }

  async checkIn(checkInDto: any, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.attendanceServiceUrl}/attendances/check-in`,
          checkInDto,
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

  async checkOut(id: number, checkOutDto: any, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.attendanceServiceUrl}/attendances/${id}/check-out`,
          checkOutDto,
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

  async findAll(query: any, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.attendanceServiceUrl}/attendances`, {
          params: query,
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async findOne(id: number, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.attendanceServiceUrl}/attendances/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async findMyAttendances(employeeId: number, query: any, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.attendanceServiceUrl}/attendances/my`, {
          params: { ...query, employeeId },
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getReport(startDate: string, endDate: string, token: string, employeeId?: number) {
    try {
      const params: any = { startDate, endDate };
      if (employeeId) params.employeeId = employeeId;

      const response = await firstValueFrom(
        this.httpService.get(`${this.attendanceServiceUrl}/attendances/report`, {
          params,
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