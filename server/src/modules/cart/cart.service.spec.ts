import { Test, TestingModule } from '@nestjs/testing';
import { CartService } from './cart.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { ProductService } from '../product/product.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

const mockProduct = {
  id: 'p1',
  status: 'active',
  stock: 10,
  skus: [{ id: 's1', stock: 5 }],
};

const mockCart = { id: 'cart-1', customerId: 'c1' };
const mockCartItem = { id: 'item-1', cartId: 'cart-1', quantity: 2 };

const mockPrismaService = {
  cart: {
    findUnique: jest.fn().mockResolvedValue(mockCart),
    create: jest.fn().mockResolvedValue(mockCart),
  },
  cartItem: {
    findFirst: jest.fn(),
    create: jest.fn().mockResolvedValue(mockCartItem),
    update: jest.fn().mockResolvedValue(mockCartItem),
    delete: jest.fn().mockResolvedValue({}),
    deleteMany: jest.fn().mockResolvedValue({}),
    findUnique: jest.fn(),
  },
};

const mockRedisService = {};
const mockProductService = {
  findOne: jest.fn().mockResolvedValue(mockProduct),
};

describe('CartService', () => {
  let service: CartService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: RedisService, useValue: mockRedisService },
        { provide: ProductService, useValue: mockProductService },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('addToCart', () => {
    it('should add item to cart', async () => {
      await service.addToCart('c1', 'p1', 's1', 1);
      expect(prisma.cartItem.create).toHaveBeenCalled();
    });

    it('should throw error if stock is insufficient', async () => {
      await expect(service.addToCart('c1', 'p1', 's1', 10)).rejects.toThrow(BadRequestException);
    });
  });

  describe('updateQuantity', () => {
    it('should update item quantity', async () => {
      (prisma.cartItem.findUnique as jest.Mock).mockResolvedValueOnce({
        ...mockCartItem,
        cart: { customerId: 'c1' },
      });
      await service.updateQuantity('c1', 'item-1', 5);
      expect(prisma.cartItem.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { quantity: 5 } }),
      );
    });

    it('should throw NotFound if item belongs to another user', async () => {
      (prisma.cartItem.findUnique as jest.Mock).mockResolvedValueOnce({
        ...mockCartItem,
        cart: { customerId: 'other' },
      });
      await expect(service.updateQuantity('c1', 'item-1', 5)).rejects.toThrow(NotFoundException);
    });
  });
});
