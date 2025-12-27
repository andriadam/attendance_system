import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { CheckInDto } from './dto/check-in.dto';
import { CheckOutDto } from './dto/check-out.dto';
import { QueryAttendanceDto } from './dto/query-attendance.dto';

@ApiTags('attendances')
@Controller('attendances')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('check-in')
  @ApiOperation({ summary: 'Check-in attendance' })
  @ApiResponse({ status: 201, description: 'Checked in successfully' })
  @ApiResponse({ status: 409, description: 'Already checked in' })
  checkIn(@Body() checkInDto: CheckInDto) {
    return this.attendanceService.checkIn(checkInDto);
  }

  @Patch(':id/check-out')
  @ApiOperation({ summary: 'Check-out attendance' })
  @ApiResponse({ status: 200, description: 'Checked out successfully' })
  @ApiResponse({ status: 404, description: 'Attendance not found' })
  checkOut(@Param('id') id: string, @Body() checkOutDto: CheckOutDto) {
    return this.attendanceService.checkOut(+id, checkOutDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all attendances with filters' })
  @ApiResponse({ status: 200, description: 'Return all attendances' })
  findAll(@Query() query: QueryAttendanceDto) {
    return this.attendanceService.findAll(query);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my attendances' })
  @ApiResponse({ status: 200, description: 'Return user attendances' })
  findMyAttendances(
    @Query('employeeId') employeeId: string,
    @Query() query: QueryAttendanceDto,
  ) {
    return this.attendanceService.findMyAttendances(+employeeId, query);
  }

  @Get('report')
  @ApiOperation({ summary: 'Get attendance report' })
  @ApiResponse({ status: 200, description: 'Return attendance report' })
  getReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('employeeId') employeeId?: string,
  ) {
    return this.attendanceService.getAttendanceReport(
      startDate,
      endDate,
      employeeId ? +employeeId : undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get attendance by ID' })
  @ApiResponse({ status: 200, description: 'Return attendance' })
  @ApiResponse({ status: 404, description: 'Attendance not found' })
  findOne(@Param('id') id: string) {
    return this.attendanceService.findOne(+id);
  }
}