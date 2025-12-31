import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { Attendance } from './entities/attendance.entity';
import { Employee } from './entities/employee.entity';
import { TypeOrmModuleOptions } from '@nestjs/typeorm/dist/interfaces/typeorm-options.interface';
import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: path.resolve(process.cwd(), '.env'), // ← IMPORTANT
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],

      useFactory: (configService: ConfigService): TypeOrmModuleOptions => {
        const dbType = configService.get<string>('DB_TYPE') || 'mysql';
        const dbPort = parseInt(configService.get<string>('DB_PORT') || '3306', 10);

        // Base configuration
        const config: any = {
          type: dbType,
          host: configService.get<string>('DB_HOST') || 'localhost',
          port: dbPort,
          username: configService.get<string>('DB_USERNAME') || 'root',
          password: configService.get<string>('DB_PASSWORD') || '',
          database:
            configService.get<string>('DB_NAME') ||
            configService.get<string>('DB_DATABASE') ||
            'attendance_system',
          entities: [Attendance, Employee],
          synchronize: configService.get<boolean>('DB_SYNCHRONIZE') !== false,
          logging: ['error'],
        };

        // Database-specific configurations
        if (dbType === 'postgres') {
          // PostgreSQL-specific options
          config.ssl =
            configService.get<boolean>('DB_SSL') === true ? { rejectUnauthorized: false } : false;
        } else if (dbType === 'mysql') {
          // MySQL-specific options
          config.charset = 'utf8mb4';
        }
        return config;
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([Attendance, Employee]),
    HttpModule,
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService],
})
export class AttendanceModule { }
