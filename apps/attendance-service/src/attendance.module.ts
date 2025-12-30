import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { Attendance } from './entities/attendance.entity';
import { Employee } from './entities/employee.entity';
import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: path.resolve(process.cwd(), '.env'), // ← IMPORTANT
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        console.log('Attendance Service Environment Check:');
        console.log('DB_HOST:', configService.get('DB_HOST'));
        console.log('DB_USERNAME:', configService.get('DB_USERNAME'));

        return {
          type: 'mysql',
          host: configService.get('DB_HOST') || '127.0.0.1',
          port: parseInt(configService.get('DB_PORT') || '3306'),
          username: configService.get('DB_USERNAME') || 'root',
          password: configService.get('DB_PASSWORD') || '',
          database:
            configService.get('DB_NAME') || configService.get('DB_DATABASE') || 'attendance_system',
          entities: [Attendance, Employee],
          synchronize: false,
          logging: ['error'],
        };
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([Attendance, Employee]),
    HttpModule,
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService],
})
export class AttendanceModule {}
