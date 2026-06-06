/**
 * 微信开放平台服务
 * 封装微信 API 调用（jscode2session、手机号获取、短信验证码等）
 */

import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../common/redis/redis.service';
import { AliyunSmsService } from '../../common/sms/aliyun-sms.service';
import * as https from 'https';

export interface WechatSessionResult {
  openId: string;
  sessionKey: string;
  unionId?: string;
}

@Injectable()
export class WechatService {
  private readonly logger = new Logger(WechatService.name);
  private readonly appId: string;
  private readonly appSecret: string;
  private readonly isDev: boolean;

  constructor(
    private configService: ConfigService,
    private redisService: RedisService,
    private aliyunSmsService: AliyunSmsService,
  ) {
    this.appId = this.configService.get<string>('WECHAT_APP_ID', '');
    this.appSecret = this.configService.get<string>('WECHAT_APP_SECRET', '');
    this.isDev = this.configService.get<string>('NODE_ENV', 'development') !== 'production';
  }

  /**
   * 通过 code 获取微信 openId 和 sessionKey
   */
  async getSessionByCode(code: string): Promise<WechatSessionResult> {
    // 开发模式下使用 mock 数据
    if (this.isDev && code.startsWith('mock_')) {
      this.logger.log(`[DEV] 使用 mock 微信 session: ${code}`);
      return {
        openId: `mock_openid_${code.replace('mock_', '')}`,
        sessionKey: 'mock_session_key',
        unionId: undefined,
      };
    }

    if (!this.appId || !this.appSecret) {
      throw new InternalServerErrorException('微信 AppID 或 AppSecret 未配置');
    }

    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${this.appId}&secret=${this.appSecret}&js_code=${code}&grant_type=authorization_code`;

    try {
      const response = await this.httpGet(url);
      const data = JSON.parse(response);

      if (data.errcode) {
        this.logger.error(`微信 code 换取 session 失败: ${data.errmsg}`);
        throw new BadRequestException(`微信登录失败: ${data.errmsg}`);
      }

      return {
        openId: data.openid,
        sessionKey: data.session_key,
        unionId: data.unionid,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error('调用微信 API 失败', error);
      throw new InternalServerErrorException('微信 API 调用失败');
    }
  }

  /**
   * 发送短信验证码
   * 开发环境直接返回验证码，生产环境需对接真实短信服务
   */
  async sendSmsCode(phone: string): Promise<{ code?: string }> {
    // 生成6位随机验证码
    const smsCode = Math.floor(100000 + Math.random() * 900000).toString();

    // 存储到 Redis，5分钟有效
    const redisKey = `sms:code:${phone}`;
    await this.redisService.set(redisKey, smsCode, 300);

    if (this.isDev) {
      // 开发模式直接返回验证码（方便测试）
      this.logger.log(`[DEV] 手机号 ${phone} 的验证码: ${smsCode}`);
      return { code: smsCode };
    }

    // 生产环境调用真实短信API
    const success = await this.aliyunSmsService.sendSms(phone, process.env.ALIYUN_SMS_TEMPLATE_CODE || '', {
      code: smsCode,
    });

    if (!success) {
      throw new Error('短信发送失败');
    }

    this.logger.log(`[PROD] 已向 ${phone} 发送验证码`);
    return {};
  }

  /**
   * 验证短信验证码
   */
  async verifySmsCode(phone: string, code: string): Promise<boolean> {
    const redisKey = `sms:code:${phone}`;
    const storedCode = await this.redisService.get(redisKey);

    if (!storedCode) {
      return false;
    }

    const isValid = storedCode === code;

    // 验证成功后删除验证码（一次性使用）
    if (isValid) {
      await this.redisService.del(redisKey);
    }

    return isValid;
  }

  /**
   * 简单的 HTTP GET 请求封装
   */
  private httpGet(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      https
        .get(url, (res) => {
          let data = '';
          res.on('data', (chunk) => {
            data += chunk;
          });
          res.on('end', () => {
            resolve(data);
          });
        })
        .on('error', reject);
    });
  }
}
