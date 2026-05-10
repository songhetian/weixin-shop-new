import { Test, TestingModule } from '@nestjs/testing';
import { AfterSalesService } from './after-sales.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

const mockOrder = { id: 'o1', customerId: 'c1', status: 'paid' };
const mockAfterSale = { id: 'as1', orderId: 'o1', status: 'pending', type: 'return_refund' };

const mockPrismaService = {
  $transaction: jest.fn((callback) => callback(mockPrismaService)),
  order: {
    findUnique: jest.fn().mockResolvedValue(mockOrder),
  },
  afterSale: {
    create: jest.fn().mockResolvedValue(mockAfterSale),
    findUnique: jest.fn().mockResolvedValue(mockAfterSale),
    update: jest.fn().mockResolvedValue(mockAfterSale),
    findMany: jest.fn().mockResolvedValue([mockAfterSale]),
  },
};

describe('AfterSalesService', () => {
  let service: AfterSalesService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AfterSalesService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<AfterSalesService>(AfterSalesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an after-sales application', async () => {
      const data: any = { order: { connect: { id: 'o1' } } };
      const result = await service.create('c1', data);
      expect(result).toEqual(mockAfterSale);
    });

    it('should throw if order not found', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValueOnce(null);
      await expect(service.create('c1', { order: { connect: { id: 'o1' } } } as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('audit', () => {
    it('should audit application', async () => {
      await service.audit('as1', 'approved');
      expect(prisma.afterSale.update).toHaveBeenCalled();
    });
  });
});
