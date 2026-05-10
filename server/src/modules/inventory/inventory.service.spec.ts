import { Test, TestingModule } from '@nestjs/testing';
import { InventoryService } from './inventory.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { BadRequestException } from '@nestjs/common';

const mockProduct = { id: 'p1', name: 'Product 1', stock: 100, stockAlert: 10 };
const mockSku = { id: 's1', productId: 'p1', name: 'SKU 1', stock: 50 };

const mockPrismaService = {
  $transaction: jest.fn((callback) => callback(mockPrismaService)),
  product: {
    findUnique: jest.fn().mockResolvedValue(mockProduct),
    update: jest.fn().mockResolvedValue({ ...mockProduct, stock: 95 }),
  },
  productSku: {
    findUnique: jest.fn().mockResolvedValue(mockSku),
    update: jest.fn().mockResolvedValue({ ...mockSku, stock: 45 }),
  },
  inventoryLog: {
    create: jest.fn().mockResolvedValue({}),
  },
};

describe('InventoryService', () => {
  let service: InventoryService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InventoryService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<InventoryService>(InventoryService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('lock', () => {
    it('should lock inventory successfully', async () => {
      const result = await service.lock({
        productId: 'p1',
        skuId: 's1',
        quantity: 5,
        relatedId: 'order-1',
        relatedType: 'order',
      });

      expect(prisma.productSku.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { stock: { decrement: 5 } },
        }),
      );
      expect(prisma.product.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { stock: { decrement: 5 } },
        }),
      );
      expect(prisma.inventoryLog.create).toHaveBeenCalled();
    });

    it('should throw error if stock is insufficient', async () => {
      (prisma.productSku.findUnique as jest.Mock).mockResolvedValueOnce({
        ...mockSku,
        stock: 2,
      });

      await expect(
        service.lock({
          productId: 'p1',
          skuId: 's1',
          quantity: 5,
          relatedId: 'order-1',
          relatedType: 'order',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('release', () => {
    it('should release inventory successfully', async () => {
      await service.release({
        productId: 'p1',
        skuId: 's1',
        quantity: 5,
        relatedId: 'order-1',
        relatedType: 'order',
      });

      expect(prisma.productSku.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { stock: { increment: 5 } },
        }),
      );
      expect(prisma.product.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { stock: { increment: 5 } },
        }),
      );
    });
  });

  describe('adjust', () => {
    it('should adjust inventory successfully', async () => {
      await service.adjust({
        productId: 'p1',
        skuId: 's1',
        quantity: 10,
        reason: 'purchase',
        operatorId: 'admin-1',
      });

      expect(prisma.inventoryLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            type: 'in',
            quantity: 10,
          }),
        }),
      );
    });
  });
});
