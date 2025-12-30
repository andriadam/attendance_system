import { Injectable, HttpException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class EmployeeService {
  private employeeServiceUrl: string;

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    const host = this.configService.get('EMPLOYEE_SERVICE_HOST') || 'localhost';
    const port = this.configService.get('EMPLOYEE_SERVICE_PORT') || 3002;
    this.employeeServiceUrl = `http://${host}:${port}`;
  }

  async create(createEmployeeDto: any, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.employeeServiceUrl}/employees`,
          createEmployeeDto,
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
        this.httpService.get(`${this.employeeServiceUrl}/employees`, {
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
        this.httpService.get(`${this.employeeServiceUrl}/employees/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async update(id: number, updateEmployeeDto: any, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.employeeServiceUrl}/employees/${id}`,
          updateEmployeeDto,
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

  async remove(id: number, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.delete(`${this.employeeServiceUrl}/employees/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async search(searchTerm: string, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.employeeServiceUrl}/employees/search`, {
          params: { q: searchTerm },
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async findByUserId(userId: number, token: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.employeeServiceUrl}/employees/user/${userId}`, {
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