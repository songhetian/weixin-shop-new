import { Test, TestingModule } from '@nestjs/testing';
import { PromotionService } from './promotion.service';
import { CouponService } from './coupon.service';
import { DiscountService } from './discount.service';
import { Prisma } from '@prisma/client';

describe('PromotionService', () => {
  let service: PromotionService;
  let couponService: CouponService;
  let discountService: DiscountService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromotionService,
        {
          provide: CouponService,
          useValue: {
            validateCoupon: jest.fn(),
            calculateDiscount: jest.fn(),
          },
        },
        {
          provide: DiscountService,
          useValue: {
            getActiveRules: jest.fn().mockResolvedValue([]),
            calculateAutoDiscounts: jest.fn().mockReturnValue({
              totalDiscount: new Prisma.Decimal(0),
              appliedRules: [],
            }),
          },
        },
      ],
    }).compile();

    service = module.get<PromotionService>(PromotionService);
    couponService = module.get<CouponService>(CouponService);
    discountService = module.get<DiscountService>(DiscountService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateOrderPromotions', () => {
    const mockItems = [
      { productId: 'p1', categoryId: 'c1', price: 100, quantity: 2 }, // Total 200
    ];

    it('should calculate base total without promotions', async () => {
      const result = await service.calculateOrderPromotions({
        customerId: 'user1',
        items: mockItems,
      });

      expect(result.originalTotal.toNumber()).toBe(200);
      expect(result.totalDiscount.toNumber()).toBe(0);
      expect(result.finalAmount.toNumber()).toBe(200);
    });

    it('should apply discount rules', async () => {
      (discountService.calculateAutoDiscounts as jest.Mock).mockReturnValue({
        totalDiscount: new Prisma.Decimal(20),
        appliedRules: [{ id: 'rule1', name: '满减', discount: new Prisma.Decimal(20) }],
      });

      const result = await service.calculateOrderPromotions({
        customerId: 'user1',
        items: mockItems,
      });

      expect(result.totalDiscount.toNumber()).toBe(20);
      expect(result.finalAmount.toNumber()).toBe(180);
      expect(result.promotionDetails).toHaveLength(1);
    });

    it('should apply coupon when provided and valid', async () => {
      (couponService.validateCoupon as jest.Mock).mockResolvedValue({
        customerCoupon: { id: 'cc1', coupon: { name: '优惠券A' } },
        applicableTotal: new Prisma.Decimal(200),
      });
      (couponService.calculateDiscount as jest.Mock).mockReturnValue(new Prisma.Decimal(50));

      const result = await service.calculateOrderPromotions({
        customerId: 'user1',
        items: mockItems,
        customerCouponId: 'cc1',
      });

      expect(result.totalDiscount.toNumber()).toBe(50);
      expect(result.finalAmount.toNumber()).toBe(150);
      expect(result.promotionDetails[0].type).toBe('coupon');
    });
  });
});
