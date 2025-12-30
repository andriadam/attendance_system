import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { Attendance, AttendanceStatus } from './entities/attendance.entity';
import { Employee } from './entities/employee.entity';
import { CheckInDto } from './dto/check-in.dto';
import { CheckOutDto } from './dto/check-out.dto';
import { QueryAttendanceDto } from './dto/query-attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private attendanceRepository: Repository<Attendance>,
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
  ) { }

  async checkIn(checkInDto: CheckInDto): Promise<Attendance> {
    // Verify employee exists
    const employee = await this.employeeRepository.findOne({
      where: { id: checkInDto.employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Get current date or use provided date
    const date = checkInDto.date ? new Date(checkInDto.date) : new Date();
    const dateOnly = new Date(date.toDateString());

    // Check if already checked in today
    const existingAttendance = await this.attendanceRepository.findOne({
      where: {
        employeeId: checkInDto.employeeId,
        date: dateOnly,
      },
    });

    if (existingAttendance) {
      throw new ConflictException('Already checked in for today');
    }

    // Determine if late (after 9:00 AM)
    const checkInTime = new Date();
    const hour = checkInTime.getHours();
    const status = hour >= 9 ? AttendanceStatus.LATE : AttendanceStatus.PRESENT;

    const attendance = this.attendanceRepository.create({
      employeeId: checkInDto.employeeId,
      date: dateOnly,
      checkInTime: checkInTime,
      photoUrl: checkInDto.photoUrl,
      checkInNotes: checkInDto.notes, // Store check-in notes in the new field
      status: status,
    });

    return this.attendanceRepository.save(attendance);
  }

  async checkOut(id: number, checkOutDto: CheckOutDto): Promise<Attendance> {
    console.log('Check-out service called');
    console.log('Attendance ID:', id);
    console.log('Check-out data:', checkOutDto);

    const attendance = await this.attendanceRepository.findOne({
      where: { id },
    });

    if (!attendance) {
      throw new NotFoundException('Attendance record not found');
    }

    if (attendance.checkOutTime) {
      throw new ConflictException('Already checked out');
    }

    attendance.checkOutTime = new Date();

    // Update photo URL for check-out if provided
    if (checkOutDto.photoUrl) {
      attendance.checkOutPhotoUrl = checkOutDto.photoUrl;
      console.log('Check-out photo saved:', checkOutDto.photoUrl);
    }

    if (checkOutDto.notes) {
      attendance.checkOutNotes = checkOutDto.notes;
    }

    const result = await this.attendanceRepository.save(attendance);
    console.log('Check-out saved successfully');

    return result;
  }

  async findAll(query: QueryAttendanceDto) {
    const {
      employeeId,
      startDate,
      endDate,
      status,
      page = 1,
      limit = 10,
    } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.attendanceRepository
      .createQueryBuilder('attendance')
      .leftJoinAndSelect('attendance.employee', 'employee');

    // Apply filters
    if (employeeId) {
      queryBuilder.andWhere('attendance.employeeId = :employeeId', {
        employeeId,
      });
    }

    if (startDate && endDate) {
      let start = startOfDay(startDate);
      let end = endOfDay(endDate);

      if (start.getTime() > end.getTime()) {
        [start, end] = [end, start];
      }

      queryBuilder.andWhere('attendance.date BETWEEN :startDate AND :endDate', {
        startDate: start,
        endDate: end,
      });
    } else if (startDate) {
      const start = startOfDay(startDate);
      queryBuilder.andWhere('attendance.date >= :startDate', {
        startDate: start,
      });
    } else if (endDate) {
      const end = endOfDay(endDate);
      queryBuilder.andWhere('attendance.date <= :endDate', {
        endDate: end,
      });
    }


    if (status) {
      queryBuilder.andWhere('attendance.status = :status', { status });
    }

    // Order by date descending
    queryBuilder.orderBy('attendance.date', 'DESC');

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

  async findOne(id: number): Promise<Attendance> {
    const attendance = await this.attendanceRepository.findOne({
      where: { id },
      relations: ['employee'],
    });

    if (!attendance) {
      throw new NotFoundException(`Attendance with ID ${id} not found`);
    }

    return attendance;
  }

  async findMyAttendances(
    employeeId: number,
    query: QueryAttendanceDto,
  ) {
    return this.findAll({ ...query, employeeId });
  }

  async getTodayAttendance(employeeId: number): Promise<Attendance | null> {
    const today = new Date();
    const dateOnly = new Date(today.toDateString());

    return this.attendanceRepository.findOne({
      where: {
        employeeId,
        date: dateOnly,
      },
    });
  }

  async getAttendanceReport(
    startDate: string,
    endDate: string,
    employeeId?: number,
  ) {
    const queryBuilder = this.attendanceRepository
      .createQueryBuilder('attendance')
      .leftJoinAndSelect('attendance.employee', 'employee')
      .where('attendance.date BETWEEN :startDate AND :endDate', {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });

    if (employeeId) {
      queryBuilder.andWhere('attendance.employeeId = :employeeId', {
        employeeId,
      });
    }

    const attendances = await queryBuilder.getMany();

    // Calculate statistics
    const stats = {
      total: attendances.length,
      present: attendances.filter((a) => a.status === AttendanceStatus.PRESENT)
        .length,
      late: attendances.filter((a) => a.status === AttendanceStatus.LATE).length,
      absent: attendances.filter((a) => a.status === AttendanceStatus.ABSENT)
        .length,
    };

    return {
      data: attendances,
      stats,
    };
  }
}

function startOfDay(dateLike: string | Date) {
  const d = new Date(dateLike);
  d.setHours(0, 0, 0, 0);
  return d;
}
function endOfDay(dateLike: string | Date) {
  const d = new Date(dateLike);
  d.setHours(23, 59, 59, 999);
  return d;
}