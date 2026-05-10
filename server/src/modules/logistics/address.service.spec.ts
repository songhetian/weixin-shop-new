import { Test, TestingModule } from '@nestjs/testing';
import { AddressService } from './address.service';
import { PrismaService } from '../../common/prisma/prisma.service';

const mockAddress = {
  id: 'addr-1',
  customerId: 'user1',
  name: '张三',
  phone: '13800138000',
  province: '上海',
  city: '上海市',
  district: '徐汇区',
  detail: '番禺路 100 号',
  isDefault: true,
};

const mockPrismaService = {
  $transaction: jest.fn((callback) => callback(mockPrismaService)),
  address: {
    create: jest.fn().mockResolvedValue(mockAddress),
    findMany: jest.fn().mockResolvedValue([mockAddress]),
    findFirst: jest.fn().mockResolvedValue(mockAddress),
    update: jest.fn().mockResolvedValue(mockAddress),
    updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    delete: jest.fn().mockResolvedValue({}),
  },
};

describe('AddressService', () => {
  let service: AddressService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AddressService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<AddressService>(AddressService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an address and handle default flag', async () => {
      const data: any = { ...mockAddress, id: undefined };
      const result = await service.create('user1', data);
      expect(result).toEqual(mockAddress);
      expect(prisma.address.updateMany).toHaveBeenCalled(); // 应该清除旧的默认地址
      expect(prisma.address.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all addresses for a user', async () => {
      const result = await service.findAll('user1');
      expect(result).toHaveLength(1);
      expect(prisma.address.findMany).toHaveBeenCalled();
    });
  });

  describe('setDefault', () => {
    it('should set an address as default', async () => {
      await service.setDefault('user1', 'addr-1');
      expect(prisma.address.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { customerId: 'user1', isDefault: true } }),
      );
      expect(prisma.address.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'addr-1', customerId: 'user1' } }),
      );
    });
  });
});
