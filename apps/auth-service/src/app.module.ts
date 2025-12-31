import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth.module';
import { TypeOrmModuleOptions } from '@nestjs/typeorm/dist/interfaces/typeorm-options.interface';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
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
          autoLoadEntities: true,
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

        // App Module Database configuration: ${dbType} at ${config.host}:${config.port} - ${config.database}
        return config;
      },
      inject: [ConfigService],
    }),
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
