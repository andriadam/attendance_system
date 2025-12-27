import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { FileService } from './file.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('FileService', () => {
  let service: FileService;
  let configService: ConfigService;

  beforeEach(async () => {
    configService = new ConfigService();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FileService,
        {
          provide: ConfigService,
          useValue: configService,
        },
      ],
    }).compile();

    service = module.get<FileService>(FileService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getFileUrl', () => {
    it('should return the correct file URL', () => {
      const filename = 'test.jpg';
      const expectedUrl = 'http://localhost:3004/uploads/test.jpg';

      const result = service.getFileUrl(filename);

      expect(result).toBe(expectedUrl);
    });
  });
});