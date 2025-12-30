import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike } from 'typeorm';
import { Employee } from './entities/employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { QueryEmployeeDto } from './dto/query-employee.dto';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { User } from './entities/user.entity';
import { UserRole } from './entities/user.entity';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class EmployeeService {
  private authServiceUrl: string;

  constructor(
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    const host = this.configService.get('AUTH_SERVICE_HOST') || 'localhost';
    const port = this.configService.get('AUTH_SERVICE_PORT') || 3001;
    this.authServiceUrl = `http://${host}:${port}`;
  }

  async create(createEmployeeDto: CreateEmployeeDto): Promise<Employee> {
    // Check if employee code already exists
    const existingEmployee = await this.employeeRepository.findOne({
      where: [
        { employeeCode: createEmployeeDto.employeeCode },
        { email: createEmployeeDto.email },
      ],
    });

    if (existingEmployee) {
      throw new ConflictException('Employee code or email already exists');
    }

    // Create a user account for the employee
    let username = createEmployeeDto.email.split('@')[0]; // Use email prefix as username
    const defaultPassword = 'password123'; // Default password that employee should change later

    // Ensure username is unique by appending a number if needed
    let uniqueUsername = username;
    let counter = 1;
    let userExists = true;

    while (userExists) {
      try {
        // Try to create user in auth service using internal endpoint
        const userResponse = await firstValueFrom(
          this.httpService.post(`${this.authServiceUrl}/auth/internal/create-user`, {
            username: uniqueUsername,
            password: defaultPassword,
            role: UserRole.EMPLOYEE,
          })
        );

        const userId = userResponse.data.user.id;

        // If we get here, user was created successfully
        userExists = false;

        // Create employee with the userId
        const employeeData = { ...createEmployeeDto, userId };
        const employee = this.employeeRepository.create(employeeData);
        const savedEmployee = await this.employeeRepository.save(employee);

        // Return the employee with user relationship
        return this.findOne(savedEmployee.id);
      } catch (error) {
        // Handle different types of errors
        if (error.response?.status === 409 || error.message.includes('Conflict')) {
          // If it's a conflict error (username exists), try with a different username
          uniqueUsername = `${username}${counter}`;
          counter++;
        } else if (error.response?.status === 401) {
          // Unauthorized error - likely auth service configuration issue
          throw new ConflictException('Failed to create user account for employee: Unauthorized. Check auth service configuration and ensure it is running.');
        } else if (error.response?.status === 404) {
          // Endpoint not found
          throw new ConflictException('Failed to create user account for employee: Auth service endpoint not found. Check if auth service is running and endpoint is correct.');
        } else if (error.response?.status === 500) {
          // Internal server error
          throw new ConflictException('Failed to create user account for employee: Internal server error in auth service.');
        } else {
          // If it's a different error, re-throw it with more details
          const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
          throw new ConflictException(`Failed to create user account for employee: ${errorMessage}`);
        }
      }
    }
  }

  async findAll(query: QueryEmployeeDto) {
    const { search, status, department, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.employeeRepository
      .createQueryBuilder('employee')
      .leftJoinAndSelect('employee.user', 'user');

    // Apply filters
    if (search) {
      queryBuilder.andWhere(
        '(employee.fullName LIKE :search OR employee.employeeCode LIKE :search OR employee.email LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (status) {
      queryBuilder.andWhere('employee.status = :status', { status });
    }

    if (department) {
      queryBuilder.andWhere('employee.department = :department', { department });
    }

    // Pagination
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    return employee;
  }

  async findByUserId(userId: number): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({
      where: { userId },
      relations: ['user'],
    });

    if (!employee) {
      throw new NotFoundException(`Employee with user ID ${userId} not found`);
    }

    return employee;
  }

  async update(
    id: number,
    updateEmployeeDto: UpdateEmployeeDto,
  ): Promise<Employee> {
    const employee = await this.findOne(id);

    // Check if email or employee code is being changed to existing one
    if (
      updateEmployeeDto.email ||
      updateEmployeeDto.employeeCode
    ) {
      const existingEmployee = await this.employeeRepository.findOne({
        where: [
          { email: updateEmployeeDto.email },
          { employeeCode: updateEmployeeDto.employeeCode },
        ],
      });

      if (existingEmployee && existingEmployee.id !== id) {
        throw new ConflictException('Employee code or email already exists');
      }
    }

    Object.assign(employee, updateEmployeeDto);
    return this.employeeRepository.save(employee);
  }

  async remove(id: number): Promise<void> {
    const employee = await this.findOne(id);
    await this.employeeRepository.remove(employee);
  }

  async search(searchTerm: string): Promise<Employee[]> {
    return this.employeeRepository.find({
      where: [
        { fullName: ILike(`%${searchTerm}%`) },
        { employeeCode: ILike(`%${searchTerm}%`) },
        { email: ILike(`%${searchTerm}%`) },
      ],
      take: 20,
    });
  }
}