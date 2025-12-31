import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User } from './entities/user.entity';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { TypeOrmModuleOptions } from '@nestjs/typeorm/dist/interfaces/typeorm-options.interface';
import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: path.resolve(process.cwd(), '.env'), // ← IMPORTANT: Explicit path to root .env
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService): TypeOrmModuleOptions => {
        // Debug: Log environment variables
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
          entities: [User],
          synchronize: configService.get<boolean>('DB_SYNCHRONIZE') !== false,
          logging: ['error', 'warn'],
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
    TypeOrmModule.forFeature([User]),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const secret =
          configService.get('JWT_SECRET') || 'default-fallback-secret-change-in-production';
        const expiresIn = configService.get('JWT_EXPIRES_IN') || '60m';

        console.log('JWT Configuration:');
        console.log('Secret:', secret ? '***SET***' : 'NOT SET');
        console.log('ExpiresIn:', expiresIn);

        return {
          secret: secret,
          signOptions: {
            expiresIn: expiresIn,
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LocalStrategy],
})
export class AuthModule {}
