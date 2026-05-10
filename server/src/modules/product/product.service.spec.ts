import { Test, TestingModule } from '@nestjs/testing';
import { ProductService } from './product.service';
import { PrismaService } from '../../common/prisma/prisma.service';

const mockProduct = {
  id: 'product-1',
  name: '测试商品',
  description: '商品描述',
  price: 99.9,
  status: 'active',
  visibility: 'all',
  categoryId: 'cat-1',
  deletedAt: null,
};

const mockPrismaService = {
  product: {
    create: jest.fn().mockResolvedValue(mockProduct),
    findMany: jest.fn().mockResolvedValue([mockProduct]),
    findUnique: jest.fn().mockResolvedValue(mockProduct),
    update: jest.fn().mockResolvedValue(mockProduct),
    delete: jest.fn().mockResolvedValue(mockProduct),
  },
};

describe('ProductService', () => {
  let service: ProductService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a product', async () => {
      const dto: any = { name: '新商品', price: 100, categoryId: 'cat-1' };
      const result = await service.create(dto);
      expect(result).toEqual(mockProduct);
      expect(prisma.product.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return products with visibility filter for external users', async () => {
      await service.findAll({ isInternal: false });
      expect(prisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            visibility: { in: ['all', 'external'] },
            status: 'active',
          }),
        }),
      );
    });

    it('should return products with visibility filter for internal users', async () => {
      await service.findAll({ isInternal: true });
      expect(prisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            visibility: { in: ['all', 'internal'] },
            status: 'active',
          }),
        }),
      );
    });

    it('should not apply visibility filters for admin', async () => {
      await service.findAll({ isAdmin: true });
      expect(prisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {},
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a product by id', async () => {
      const result = await service.findOne({ id: 'product-1' });
      expect(result).toEqual(mockProduct);
      expect(prisma.product.findUnique).toHaveBeenCalled();
    });
  });

  describe('hardDelete', () => {
    it('should hard delete a product', async () => {
      await service.hardDelete({ id: 'product-1' });
      expect(prisma.product.delete).toHaveBeenCalledWith({
        where: { id: 'product-1' },
      });
    });
  });
});
