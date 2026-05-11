import { Test, TestingModule } from '@nestjs/testing';
import { PaymentService } from './payment.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { OrderService } from '../order/order.service';
import { Prisma } from '@prisma/client';

const mockOrder = {
  id: 'o1',
  customerId: 'c1',
  status: 'pending',
  finalAmount: new Prisma.Decimal(100),
};

const mockPayment = {
  id: 'pay1',
  paymentNo: 'PAY123',
  orderId: 'o1',
  status: 'pending',
  amount: new Prisma.Decimal(100),
};

const mockPrismaService = {
  $transaction: jest.fn((callback) => callback(mockPrismaService)),
  payment: {
    findUnique: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue(mockPayment),
    update: jest.fn().mockResolvedValue(mockPayment),
  },
  order: {
    update: jest.fn().mockResolvedValue(mockOrder),
  },
  refundRecord: {
    aggregate: jest.fn().mockResolvedValue({ _sum: { actualAmount: null } }),
    create: jest.fn().mockResolvedValue({ id: 'ref1', refundNo: 'REF1' }),
    update: jest.fn().mockResolvedValue({ id: 'ref1' }),
    findUnique: jest.fn().mockResolvedValue({ id: 'ref1', status: 'success' }),
  },
};

const mockOrderService = {
  findOne: jest.fn().mockResolvedValue(mockOrder),
};

describe('PaymentService', () => {
  let service: PaymentService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: OrderService, useValue: mockOrderService },
      ],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createPayment', () => {
    it('should generate payment parameters', async () => {
      const result = await service.createPayment('o1', 'c1');
      expect(result).toHaveProperty('paySign');
      expect(prisma.payment.create).toHaveBeenCalled();
    });
  });

  describe('handleWechatCallback', () => {
    it('should update payment and order status on success', async () => {
      (prisma.payment.findUnique as jest.Mock).mockResolvedValueOnce(mockPayment);
      
      const result = await service.handleWechatCallback({
        out_trade_no: 'PAY123',
        transaction_id: 'trans123',
        trade_state: 'SUCCESS',
      });

      expect(result.code).toBe('SUCCESS');
      expect(prisma.payment.update).toHaveBeenCalled();
      expect(prisma.order.update).toHaveBeenCalled();
    });
  });

  describe('refund', () => {
    it('should allow partial refund when payment succeeded', async () => {
      (prisma.payment.findUnique as jest.Mock).mockResolvedValueOnce({
        ...mockPayment,
        status: 'success',
        amount: new Prisma.Decimal(100),
        order: mockOrder,
      });

      await service.refund({ orderId: 'o1', amount: 30, reason: 'partial' });

      expect(prisma.refundRecord.create).toHaveBeenCalled();
      expect(prisma.refundRecord.update).toHaveBeenCalled();
    });

    it('should reject when cumulative refund would exceed paid amount', async () => {
      (prisma.payment.findUnique as jest.Mock).mockResolvedValueOnce({
        ...mockPayment,
        status: 'success',
        amount: new Prisma.Decimal(100),
        order: mockOrder,
      });
      (prisma.refundRecord.aggregate as jest.Mock).mockResolvedValueOnce({
        _sum: { actualAmount: new Prisma.Decimal(80) },
      });

      await expect(service.refund({ orderId: 'o1', amount: 30 })).rejects.toThrow();
    });
  });
});
