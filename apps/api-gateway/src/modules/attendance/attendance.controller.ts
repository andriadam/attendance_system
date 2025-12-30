import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';

@ApiTags('attendances')
@Controller('attendances')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('check-in')
  @ApiOperation({ summary: 'Check-in attendance' })
  @ApiResponse({ status: 201, description: 'Checked in successfully' })
  @ApiResponse({ status: 409, description: 'Already checked in' })
  checkIn(
    @Body() checkInDto: any,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.attendanceService.checkIn(checkInDto, token);
  }

  @Patch(':id/check-out')
  @ApiOperation({ summary: 'Check-out attendance' })
  @ApiResponse({ status: 200, description: 'Checked out successfully' })
  @ApiResponse({ status: 404, description: 'Attendance not found' })
  checkOut(
    @Param('id') id: string,
    @Body() checkOutDto: any,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.attendanceService.checkOut(+id, checkOutDto, token);
  }

  @Get()
  @ApiOperation({ summary: 'Get all attendances with filters' })
  @ApiResponse({ status: 200, description: 'Return all attendances' })
  findAll(
    @Query() query: any,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.attendanceService.findAll(query, token);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my attendances' })
  @ApiResponse({ status: 200, description: 'Return user attendances' })
  findMyAttendances(
    @Query('employeeId') employeeId: string,
    @Query() query: any,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    // The employeeId parameter here is the actual employee ID (frontend handles user ID to employee ID translation)
    return this.attendanceService.findMyAttendances(+employeeId, query, token);
  }

  @Get('report')
  @ApiOperation({ summary: 'Get attendance report' })
  @ApiResponse({ status: 200, description: 'Return attendance report' })
  getReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Headers('authorization') authorization: string,
    @Query('employeeId') employeeId?: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.attendanceService.getReport(
      startDate,
      endDate,
      token,
      employeeId ? +employeeId : undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get attendance by ID' })
  @ApiResponse({ status: 200, description: 'Return attendance' })
  @ApiResponse({ status: 404, description: 'Attendance not found' })
  findOne(
    @Param('id') id: string,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.attendanceService.findOne(+id, token);
  }
}