import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardOverview() {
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
        where: { status: 'paid' },
        _sum: { finalAmount: true },
      }),
      this.prisma.order.aggregate({
        where: { status: 'paid', createdAt: { gte: today } },
        _sum: { finalAmount: true },
      }),
      this.prisma.customer.count(),
    ]);

    return {
      overview: {
        totalOrders,
        todayOrders,
        totalSales: totalSales._sum.finalAmount || 0,
        todaySales: todaySales._sum.finalAmount || 0,
        totalUsers,
      },
    };
  }
}
