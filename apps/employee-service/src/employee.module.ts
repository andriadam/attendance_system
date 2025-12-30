import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { EmployeeController } from './employee.controller';
import { EmployeeService } from './employee.service';
import { Employee } from './entities/employee.entity';
import { User } from './entities/user.entity';
import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: path.resolve(process.cwd(), '.env'), // ← IMPORTANT
    }),
    HttpModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        console.log('Employee Service Environment Check:');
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
          entities: [Employee, User],
          synchronize: false,
          logging: ['error'],
        };
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([Employee, User]),
  ],
  controllers: [EmployeeController],
  providers: [EmployeeService],
})
export class EmployeeModule {}
