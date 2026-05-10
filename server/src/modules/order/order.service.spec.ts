import { Test, TestingModule } from '@nestjs/testing';
import { OrderService } from './order.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { InventoryService } from '../inventory/inventory.service';
import { ProductService } from '../product/product.service';
import { CartService } from '../cart/cart.service';
import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

const mockProduct = {
  id: 'p1',
  name: 'Product 1',
  price: new Prisma.Decimal(100),
  status: 'active',
  stock: 10,
  skus: [{ id: 's1', name: 'SKU 1', price: new Prisma.Decimal(110), stock: 5 }],
};

const mockOrder = {
  id: 'o1',
  orderNo: '20240101000001',
  status: 'pending',
  customerId: 'c1',
  items: [
    { productId: 'p1', skuId: 's1', quantity: 1, price: new Prisma.Decimal(110) }
  ]
};

const mockPrismaService = {
  $transaction: jest.fn((callback) => callback(mockPrismaService)),
  product: {
    findUnique: jest.fn().mockResolvedValue(mockProduct),
    update: jest.fn().mockResolvedValue({ ...mockProduct, stock: 9 }),
  },
  productSku: {
    findUnique: jest.fn().mockResolvedValue(mockProduct.skus[0]),
    update: jest.fn().mockResolvedValue({ ...mockProduct.skus[0], stock: 4 }),
  },
  inventoryLog: {
    create: jest.fn(),
  },
  order: {
    create: jest.fn().mockResolvedValue(mockOrder),
    findUnique: jest.fn().mockResolvedValue(mockOrder),
    update: jest.fn().mockResolvedValue(mockOrder),
    findMany: jest.fn().mockResolvedValue([mockOrder]),
  },
  cart: {
    findUnique: jest.fn().mockResolvedValue({ id: 'cart-1' }),
  },
  cartItem: {
    deleteMany: jest.fn(),
  },
  shipment: {
    create: jest.fn(),
  }
};

const mockInventoryService = {
  lock: jest.fn(),
  release: jest.fn(),
};

const mockProductService = {
  findOne: jest.fn(),
};

const mockCartService = {
  clearCart: jest.fn(),
};

describe('OrderService', () => {
  let service: OrderService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: InventoryService, useValue: mockInventoryService },
        { provide: ProductService, useValue: mockProductService },
        { provide: CartService, useValue: mockCartService },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an order successfully', async () => {
      const result = await service.create('c1', {
        addressId: 'addr-1',
        items: [{ productId: 'p1', skuId: 's1', quantity: 1 }],
      });

      expect(result).toEqual(mockOrder);
      expect(prisma.order.create).toHaveBeenCalled();
      expect(prisma.productSku.update).toHaveBeenCalled();
      expect(prisma.cartItem.deleteMany).toHaveBeenCalled();
    });

    it('should throw error if product is inactive', async () => {
      (prisma.product.findUnique as jest.Mock).mockResolvedValueOnce({
        ...mockProduct,
        status: 'inactive',
      });

      await expect(
        service.create('c1', {
          addressId: 'addr-1',
          items: [{ productId: 'p1', skuId: 's1', quantity: 1 }],
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('cancel', () => {
    it('should cancel an order and release inventory', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValueOnce({
        ...mockOrder,
        items: [{ productId: 'p1', skuId: 's1', quantity: 1 }],
      });

      await service.cancel('o1', 'test reason');

      expect(prisma.order.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'cancelled' }),
        }),
      );
      expect(prisma.productSku.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { stock: { increment: 1 } },
        }),
      );
    });
  });
});
