import { Injectable, Logger } from '@nestjs/common';
import * as Dysmsapi from '@alicloud/dysmsapi20170525';
import * as OpenApi from '@alicloud/openapi-client';

@Injectable()
export class AliyunSmsService {
  private readonly logger = new Logger(AliyunSmsService.name);
  private client: Dysmsapi.default;

  constructor() {
    const config = new OpenApi.Config({
      accessKeyId: process.env.ALIYUN_ACCESS_KEY_ID,
      accessKeySecret: process.env.ALIYUN_ACCESS_KEY_SECRET,
      endpoint: 'dysmsapi.aliyuncs.com',
    });
    this.client = new Dysmsapi.default(config);
  }

  async sendSms(phone: string, templateCode: string, templateParam: Record<string, string>) {
    const request = new Dysmsapi.SendSmsRequest({
      phoneNumbers: phone,
      signName: process.env.ALIYUN_SMS_SIGN_NAME,
      templateCode: templateCode,
      templateParam: JSON.stringify(templateParam),
    });

    try {
      const response = await this.client.sendSms(request);
      if (response.body.code === 'OK') {
        this.logger.log(`SMS sent successfully to ${phone}`);
        return true;
      }
      this.logger.error(`SMS failed: ${response.body.message}`);
      return false;
    } catch (error) {
      this.logger.error(`SMS error: ${error.message}`);
      return false;
    }
  }
}
