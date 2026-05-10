import { Test, TestingModule } from '@nestjs/testing';
import { MarketingService } from './marketing.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { BadRequestException } from '@nestjs/common';

const mockCoupon = {
  id: 'c1',
  name: 'Test Coupon',
  totalCount: 10,
  receivedCount: 0,
  limitPerUser: 1,
  isActive: true,
  endAt: new Date(Date.now() + 86400000),
};

const mockPrismaService = {
  $transaction: jest.fn((callback) => callback(mockPrismaService)),
  coupon: {
    create: jest.fn().mockResolvedValue(mockCoupon),
    findUnique: jest.fn().mockResolvedValue(mockCoupon),
    update: jest.fn().mockResolvedValue(mockCoupon),
    findMany: jest.fn().mockResolvedValue([mockCoupon]),
  },
  customerCoupon: {
    count: jest.fn().mockResolvedValue(0),
    create: jest.fn().mockResolvedValue({ id: 'cc1' }),
  },
  discountRule: {
    create: jest.fn(),
    findMany: jest.fn(),
  }
};

describe('MarketingService', () => {
  let service: MarketingService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MarketingService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<MarketingService>(MarketingService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('distributeCoupon', () => {
    it('should distribute coupon successfully', async () => {
      const result = await service.distributeCoupon('c1', 'user1');
      expect(result).toHaveProperty('id', 'cc1');
      expect(prisma.customerCoupon.create).toHaveBeenCalled();
      expect(prisma.coupon.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { receivedCount: { increment: 1 } } }),
      );
    });

    it('should throw if coupon is fully received', async () => {
      (prisma.coupon.findUnique as jest.Mock).mockResolvedValueOnce({
        ...mockCoupon,
        receivedCount: 10,
      });

      await expect(service.distributeCoupon('c1', 'user1')).rejects.toThrow(BadRequestException);
    });

    it('should throw if user reached limit', async () => {
      (prisma.customerCoupon.count as jest.Mock).mockResolvedValueOnce(1);

      await expect(service.distributeCoupon('c1', 'user1')).rejects.toThrow(BadRequestException);
    });
  });
});
