import { Test, TestingModule } from '@nestjs/testing';
import { NotificationService } from './notification.service';
import { PrismaService } from '../../common/prisma/prisma.service';

const mockNotification = {
  id: 'n1',
  title: 'Test Title',
  content: 'Hello World',
};

const mockPrismaService = {
  notificationTemplate: {
    findUnique: jest.fn().mockResolvedValue({
      id: 't1',
      title: 'Test Title',
      content: 'Hello {{name}}',
      isActive: true,
    }),
  },
  notification: {
    create: jest.fn().mockResolvedValue(mockNotification),
  },
  notificationLog: {
    create: jest.fn().mockResolvedValue({}),
  },
};

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should send notification', async () => {
    const result = await service.send({
      type: 'system',
      templateId: 't1',
      targetType: 'user',
      targetId: 'u1',
      channel: 'app',
      data: { name: 'World' },
    });

    expect(result).toEqual(mockNotification);
    expect(mockPrismaService.notification.create).toHaveBeenCalled();
  });
});
