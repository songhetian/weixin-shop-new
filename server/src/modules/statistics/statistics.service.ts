import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';

@Injectable()
export class StatisticsService {
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  /**
   * 获取仪表盘概览数据
   */
  async getDashboardOverview() {
    const cacheKey = 'admin:statistics:overview';
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      todayOrders,
      totalSales,
      todaySales,
      totalUsers,
    ] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.count({ where: { createdAt: { gte: today } } }),
      this.prisma.order.aggregate({
        where: { status: { in: ['paid', 'shipped', 'completed'] } },
        _sum: { finalAmount: true },
      }),
      this.prisma.order.aggregate({
        where: {
          status: { in: ['paid', 'shipped', 'completed'] },
          createdAt: { gte: today },
        },
        _sum: { finalAmount: true },
      }),
      this.prisma.customer.count(),
    ]);

    const result = {
      totalOrders,
      todayOrders,
      totalSales: Number(totalSales._sum.finalAmount || 0),
      todaySales: Number(todaySales._sum.finalAmount || 0),
      totalUsers,
    };

    await this.redis.setJson(cacheKey, result, this.CACHE_TTL);
    return result;
  }

  /**
   * 获取销售趋势 (最近30天)
   */
  async getSalesTrend() {
    const cacheKey = 'admin:statistics:sales_trend';
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 29);
    startDate.setHours(0, 0, 0, 0);

    // 获取最近30天的订单数据
    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: { gte: startDate },
        status: { in: ['paid', 'shipped', 'completed'] },
      },
      select: {
        finalAmount: true,
        createdAt: true,
      },
    });

    // 初始化30天的数据结构
    const trendMap = new Map();
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      trendMap.set(dateStr, { date: dateStr, sales: 0, orders: 0 });
    }

    // 填充数据
    orders.forEach((order) => {
      const dateStr = order.createdAt.toISOString().split('T')[0];
      if (trendMap.has(dateStr)) {
        const item = trendMap.get(dateStr);
        item.sales += Number(order.finalAmount);
        item.orders += 1;
      }
    });

    const result = Array.from(trendMap.values()).reverse();
    await this.redis.setJson(cacheKey, result, this.CACHE_TTL);
    return result;
  }

  /**
   * 获取品类销量分布
   */
  async getCategoryDistribution() {
    const cacheKey = 'admin:statistics:category_dist';
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    // 按品类统计销售额
    const items = await this.prisma.orderItem.findMany({
      where: {
        order: { status: { in: ['paid', 'shipped', 'completed'] } },
      },
      select: {
        subtotal: true,
        product: {
          select: {
            category: {
              select: { name: true },
            },
          },
        },
      },
    });

    const distMap = new Map<string, number>();
    items.forEach((item) => {
      const categoryName = item.product?.category?.name || '未知分类';
      const current = distMap.get(categoryName) || 0;
      distMap.set(categoryName, current + Number(item.subtotal));
    });

    const result = Array.from(distMap.entries()).map(([name, value]) => ({
      name,
      value,
    }));

    await this.redis.setJson(cacheKey, result, this.CACHE_TTL);
    return result;
  }

  /**
   * 获取热销商品排行 (前10)
   */
  async getTopProducts() {
    const cacheKey = 'admin:statistics:top_products';
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const topProducts = await this.prisma.product.findMany({
      orderBy: { sales: 'desc' },
      take: 10,
      select: {
        id: true,
        name: true,
        sales: true,
        price: true,
        thumbnail: true,
      },
    });

    // 补充销售额统计 (从 OrderItem)
    const productIds = topProducts.map((p) => p.id);
    const salesStats = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      where: {
        productId: { in: productIds },
        order: { status: { in: ['paid', 'shipped', 'completed'] } },
      },
      _sum: { subtotal: true },
    });

    const statsMap = new Map(salesStats.map((s) => [s.productId, Number(s._sum.subtotal || 0)]));

    const result = topProducts.map((p) => ({
      ...p,
      salesAmount: statsMap.get(p.id) || 0,
    }));

    await this.redis.setJson(cacheKey, result, this.CACHE_TTL);
    return result;
  }

  /**
   * 获取订单状态分布
   */
  async getOrderStatusDistribution() {
    const cacheKey = 'admin:statistics:order_status_dist';
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const statusCounts = await this.prisma.order.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    const statusMap: Record<string, string> = {
      pending: '待支付',
      paid: '已支付',
      shipped: '已发货',
      completed: '已完成',
      cancelled: '已取消',
    };

    const result = statusCounts.map((s) => ({
      type: statusMap[s.status] || s.status,
      count: s._count.id,
      status: s.status,
    }));

    await this.redis.setJson(cacheKey, result, this.CACHE_TTL);
    return result;
  }
}
