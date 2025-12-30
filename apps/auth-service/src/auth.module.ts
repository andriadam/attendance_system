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
import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: path.resolve(process.cwd(), '.env'), // ← IMPORTANT: Explicit path to root .env
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        // Debug: Log environment variables
        console.log('Auth Service Environment Check:');
        console.log('DB_HOST:', configService.get('DB_HOST'));
        console.log('DB_PORT:', configService.get('DB_PORT'));
        console.log('DB_USERNAME:', configService.get('DB_USERNAME'));
        console.log('DB_NAME:', configService.get('DB_NAME'));
        console.log('JWT_SECRET:', configService.get('JWT_SECRET') ? '***SET***' : 'NOT SET');

        return {
          type: 'mysql',
          host: configService.get('DB_HOST') || '127.0.0.1',
          port: parseInt(configService.get('DB_PORT') || '3306'),
          username: configService.get('DB_USERNAME') || 'root',
          password: configService.get('DB_PASSWORD') || '', // Empty string for no password
          database:
            configService.get('DB_NAME') || configService.get('DB_DATABASE') || 'attendance_system',
          entities: [User],
          synchronize: false,
          logging: ['error', 'warn'],
        };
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
