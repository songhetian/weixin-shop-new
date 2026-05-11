import { Test, TestingModule } from '@nestjs/testing';
import { AfterSalesService } from './after-sales.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { PaymentService } from '../payment/payment.service';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

const mockConfigService = {
  get: jest.fn((key: string, def?: string) => {
    if (key === 'AFTER_SALES_PLATFORM_WINDOW_DAYS') return '15';
    return def;
  }),
};

const baseOrder = {
  id: 'o1',
  customerId: 'c1',
  status: 'paid',
  finalAmount: new Prisma.Decimal(100),
  createdAt: new Date(),
  paidAt: new Date(),
  shippedAt: null,
  completedAt: null,
  items: [{ id: 'i1', productId: 'p1', quantity: 1, returnedQuantity: 0, name: '商品' }],
};

const mockOrderPaid = { ...baseOrder, status: 'paid' as const };
const mockOrderShipped = {
  ...baseOrder,
  status: 'shipped' as const,
  paidAt: new Date(),
  shippedAt: new Date(),
};
const mockOrderCompleted = {
  ...baseOrder,
  status: 'completed' as const,
  paidAt: new Date(),
  shippedAt: new Date(Date.now() - 86400000),
  completedAt: new Date(),
};

const mockAfterSaleRefundOnly = {
  id: 'as1',
  orderId: 'o1',
  status: 'pending',
  type: 'refund_only',
  refundAmount: new Prisma.Decimal(10),
  reason: 'test',
  afterSaleNo: 'AS1',
};

const mockPrismaService = {
  $transaction: jest.fn((callback) => callback(mockPrismaService)),
  order: {
    findUnique: jest.fn().mockResolvedValue(mockOrderPaid),
  },
  afterSale: {
    create: jest.fn().mockResolvedValue(mockAfterSaleRefundOnly),
    findUnique: jest.fn().mockResolvedValue(mockAfterSaleRefundOnly),
    update: jest.fn().mockResolvedValue(mockAfterSaleRefundOnly),
    findMany: jest.fn().mockResolvedValue([mockAfterSaleRefundOnly]),
    aggregate: jest.fn().mockResolvedValue({ _sum: { refundAmount: null } }),
  },
};

const mockPaymentService = {
  refund: jest.fn().mockResolvedValue({ id: 'ref1' }),
  refundInTransaction: jest.fn().mockResolvedValue({ id: 'ref1' }),
};

describe('AfterSalesService', () => {
  let service: AfterSalesService;
  let prisma: PrismaService;

  beforeEach(async () => {
    jest.clearAllMocks();
    (mockPrismaService.order.findUnique as jest.Mock).mockResolvedValue(mockOrderPaid);
    (mockPrismaService.afterSale.findUnique as jest.Mock).mockResolvedValue(
      mockAfterSaleRefundOnly,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AfterSalesService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: PaymentService, useValue: mockPaymentService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AfterSalesService>(AfterSalesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create refund_only when order is paid', async () => {
      const data: any = {
        order: { connect: { id: 'o1' } },
        type: 'refund_only',
        reason: '不想要了',
        refundAmount: 10,
      };
      await service.create('c1', data);
      expect(prisma.afterSale.create).toHaveBeenCalled();
    });

    it('should allow refund_only when order is shipped (未确认收货)', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValueOnce(mockOrderShipped);
      await service.create('c1', {
        order: { connect: { id: 'o1' } },
        type: 'refund_only',
        reason: 'r',
        refundAmount: 20,
      } as any);
      expect(prisma.afterSale.create).toHaveBeenCalled();
    });

    it('should allow return_refund when order is paid', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValueOnce(mockOrderPaid);
      await service.create('c1', {
        order: { connect: { id: 'o1' } },
        type: 'return_refund',
        reason: 'r',
        refundAmount: 10,
      } as any);
      expect(prisma.afterSale.create).toHaveBeenCalled();
    });

    it('should reject full refund_only on completed order', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValueOnce(mockOrderCompleted);
      await expect(
        service.create('c1', {
          order: { connect: { id: 'o1' } },
          type: 'refund_only',
          reason: 'r',
          refundAmount: 100,
        } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('should allow partial refund_only on completed order', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValueOnce(mockOrderCompleted);
      await service.create('c1', {
        order: { connect: { id: 'o1' } },
        type: 'refund_only',
        reason: 'r',
        refundAmount: 30,
      } as any);
      expect(prisma.afterSale.create).toHaveBeenCalled();
    });

    it('should reject when past platform after-sale window', async () => {
      const old = {
        ...mockOrderCompleted,
        completedAt: new Date('2019-01-01'),
        paidAt: new Date('2019-01-01'),
        shippedAt: new Date('2019-01-02'),
      };
      (prisma.order.findUnique as jest.Mock).mockResolvedValueOnce(old);
      await expect(
        service.create('c1', {
          order: { connect: { id: 'o1' } },
          type: 'refund_only',
          reason: 'r',
          refundAmount: 1,
        } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw if order not found', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValueOnce(null);
      await expect(
        service.create('c1', { order: { connect: { id: 'o1' } } } as any),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('audit', () => {
    it('should approve refund_only when order still valid', async () => {
      await service.audit('as1', 'approved');
      expect(mockPaymentService.refund).toHaveBeenCalled();
    });
  });
});
