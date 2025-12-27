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

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
  ) {}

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

    const employee = this.employeeRepository.create(createEmployeeDto);
    return this.employeeRepository.save(employee);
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