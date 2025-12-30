import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AttendanceService } from './attendance.service';
import { Attendance } from './entities/attendance.entity';
import { Employee } from './entities/employee.entity';
import { CheckInDto } from './dto/check-in.dto';
import { CheckOutDto } from './dto/check-out.dto';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('AttendanceService', () => {
  let service: AttendanceService;
  let mockAttendanceRepository: any;
  let mockEmployeeRepository: any;

  beforeEach(async () => {
    mockAttendanceRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn(),
        getMany: jest.fn(),
      })),
    };

    mockEmployeeRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttendanceService,
        {
          provide: getRepositoryToken(Attendance),
          useValue: mockAttendanceRepository,
        },
        {
          provide: getRepositoryToken(Employee),
          useValue: mockEmployeeRepository,
        },
      ],
    }).compile();

    service = module.get<AttendanceService>(AttendanceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('checkIn', () => {
    it('should create a new attendance record when checking in', async () => {
      const checkInDto: CheckInDto = {
        employeeId: 1,
      };

      const mockEmployee = {
        id: 1,
        fullName: 'John Doe',
      };

      const mockAttendance = {
        id: 1,
        employeeId: 1,
        date: new Date(),
        checkInTime: new Date(),
        status: 'present',
      };

      mockEmployeeRepository.findOne.mockResolvedValue(mockEmployee);
      mockAttendanceRepository.findOne.mockResolvedValue(null);
      mockAttendanceRepository.create.mockReturnValue(mockAttendance);
      mockAttendanceRepository.save.mockResolvedValue(mockAttendance);

      const result = await service.checkIn(checkInDto);

      expect(result).toEqual(mockAttendance);
      expect(mockAttendanceRepository.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if employee does not exist', async () => {
      const checkInDto: CheckInDto = {
        employeeId: 999,
      };

      mockEmployeeRepository.findOne.mockResolvedValue(null);

      await expect(service.checkIn(checkInDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if already checked in today', async () => {
      const checkInDto: CheckInDto = {
        employeeId: 1,
      };

      const mockEmployee = {
        id: 1,
        fullName: 'John Doe',
      };

      const existingAttendance = {
        id: 1,
        employeeId: 1,
        date: new Date(),
        checkInTime: new Date(),
      };

      mockEmployeeRepository.findOne.mockResolvedValue(mockEmployee);
      mockAttendanceRepository.findOne.mockResolvedValue(existingAttendance);

      await expect(service.checkIn(checkInDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('checkOut', () => {
    it('should update check out time', async () => {
      const checkOutDto: CheckOutDto = {};

      const existingAttendance = {
        id: 1,
        employeeId: 1,
        date: new Date(),
        checkInTime: new Date(),
        status: 'present',
      };

      const updatedAttendance = {
        ...existingAttendance,
        checkOutTime: new Date(),
      };

      mockAttendanceRepository.findOne.mockResolvedValue(existingAttendance);
      mockAttendanceRepository.save.mockResolvedValue(updatedAttendance);

      const result = await service.checkOut(1, checkOutDto);

      expect(result).toEqual(updatedAttendance);
      expect(result.checkOutTime).toBeDefined();
    });

    it('should throw NotFoundException if attendance record does not exist', async () => {
      mockAttendanceRepository.findOne.mockResolvedValue(null);

      await expect(service.checkOut(999, {})).rejects.toThrow(NotFoundException);
    });
  });
});
