import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { HttpModule, HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { EmployeeService } from './employee.service';
import { Employee } from './entities/employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { of } from 'rxjs';
import { UserRole } from './entities/user.entity';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let mockEmployeeRepository: any;

  let mockHttpService: any;

  beforeEach(async () => {
    mockEmployeeRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn(),
      })),
    };

    mockHttpService = {
      post: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      imports: [HttpModule],
      providers: [
        EmployeeService,
        {
          provide: getRepositoryToken(Employee),
          useValue: mockEmployeeRepository,
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              switch (key) {
                case 'AUTH_SERVICE_HOST':
                  return 'localhost';
                case 'AUTH_SERVICE_PORT':
                  return '3001';
                default:
                  return null;
              }
            }),
          },
        },
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
      ],
    }).compile();

    service = module.get<EmployeeService>(EmployeeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new employee', async () => {
      const createEmployeeDto: CreateEmployeeDto = {
        employeeCode: 'EMP001',
        fullName: 'John Doe',
        email: 'john@example.com',
      };

      const savedEmployee = {
        id: 1,
        userId: 1,
        user: null, // Will be populated by findOne
        employeeCode: 'EMP001',
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: undefined,
        position: undefined,
        department: undefined,
        joinDate: undefined,
        status: 'active' as any, // Use type assertion to avoid enum issue
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock the HttpService post method to return a successful response
      mockHttpService.post.mockReturnValue(of({ data: { user: { id: 1 } } }));

      mockEmployeeRepository.findOne.mockResolvedValue(null);
      mockEmployeeRepository.create.mockReturnValue(savedEmployee);
      mockEmployeeRepository.save.mockResolvedValue(savedEmployee);

      // Mock the findOne method to return the saved employee (to avoid the NotFoundException)
      jest.spyOn(service, 'findOne').mockResolvedValue({
        ...savedEmployee,
        user: {
          id: 1,
          username: 'johndoe',
          role: UserRole.EMPLOYEE,
          password: 'hashed_password',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        } // Add user object as would be returned by findOne
      });

      const result = await service.create(createEmployeeDto);

      expect(result).toEqual(expect.objectContaining({
        id: 1,
        employeeCode: 'EMP001',
        fullName: 'John Doe',
        email: 'john@example.com'
      }));
      expect(mockEmployeeRepository.create).toHaveBeenCalledWith({
        ...createEmployeeDto,
        userId: 1
      });
    });

    it('should throw ConflictException if employee code or email already exists', async () => {
      const createEmployeeDto: CreateEmployeeDto = {
        employeeCode: 'EMP001',
        fullName: 'John Doe',
        email: 'john@example.com',
      };

      const existingEmployee = {
        id: 1,
        userId: 1,
        user: null,
        employeeCode: 'EMP001',
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        phone: undefined,
        position: undefined,
        department: undefined,
        joinDate: undefined,
        status: 'active' as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockEmployeeRepository.findOne.mockResolvedValue(existingEmployee);

      await expect(service.create(createEmployeeDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('findOne', () => {
    it('should return an employee if found', async () => {
      const employee = {
        id: 1,
        employeeCode: 'EMP001',
        fullName: 'John Doe',
        email: 'john@example.com',
      };

      mockEmployeeRepository.findOne.mockResolvedValue(employee);

      const result = await service.findOne(1);

      expect(result).toEqual(employee);
    });

    it('should throw NotFoundException if employee not found', async () => {
      mockEmployeeRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an employee', async () => {
      const existingEmployee = {
        id: 1,
        employeeCode: 'EMP001',
        fullName: 'John Doe',
        email: 'john@example.com',
      };

      const updateEmployeeDto: UpdateEmployeeDto = {
        fullName: 'John Smith',
      };

      mockEmployeeRepository.findOne.mockResolvedValue(existingEmployee);
      mockEmployeeRepository.save.mockResolvedValue({
        ...existingEmployee,
        ...updateEmployeeDto,
      });

      const result = await service.update(1, updateEmployeeDto);

      expect(result.fullName).toBe('John Smith');
    });
  });
});
