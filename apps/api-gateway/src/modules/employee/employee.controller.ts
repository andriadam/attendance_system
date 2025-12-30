import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EmployeeService } from './employee.service';

@ApiTags('employees')
@Controller('employees')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  @ApiOperation({ summary: 'Create new employee' })
  create(
    @Body() createEmployeeDto: any,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.employeeService.create(createEmployeeDto, token);
  }

  @Get()
  @ApiOperation({ summary: 'Get all employees' })
  findAll(
    @Query() query: any,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.employeeService.findAll(query, token);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search employees' })
  search(
    @Query('q') searchTerm: string,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.employeeService.search(searchTerm, token);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee by ID' })
  findOne(
    @Param('id') id: string,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.employeeService.findOne(+id, token);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update employee' })
  update(
    @Param('id') id: string,
    @Body() updateEmployeeDto: any,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.employeeService.update(+id, updateEmployeeDto, token);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get employee by user ID' })
  findByUserId(
    @Param('userId') userId: string,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.employeeService.findByUserId(+userId, token);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete employee' })
  remove(
    @Param('id') id: string,
    @Headers('authorization') authorization: string,
  ) {
    const token = authorization?.replace('Bearer ', '');
    return this.employeeService.remove(+id, token);
  }
}