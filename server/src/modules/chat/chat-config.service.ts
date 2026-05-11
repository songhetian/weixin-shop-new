import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class ChatConfigService {
  constructor(private prisma: PrismaService) {}

  async getConfigs() {
    return this.prisma.chatConfig.findMany();
  }

  async updateConfig(key: string, value: string) {
    return this.prisma.chatConfig.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
}
