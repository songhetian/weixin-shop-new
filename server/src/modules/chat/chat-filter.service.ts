import { Injectable } from '@nestjs/common';

@Injectable()
export class ChatFilterService {
  private sensitiveWords: string[] = ['联系方式', '加微信', 'vx', '手机号', '私下']; // 示例库

  /**
   * 过滤敏感词，替换为 *
   */
  filter(content: string): string {
    let filteredContent = content;
    this.sensitiveWords.forEach(word => {
      const reg = new RegExp(word, 'gi');
      filteredContent = filteredContent.replace(reg, '*'.repeat(word.length));
    });
    return filteredContent;
  }

  /**
   * 检查是否包含敏感信息（如外链、二维码特征）
   */
  containsSensitiveInfo(content: string): boolean {
    const sensitivePatterns = [/http[s]?:\/\//, /wx\.qq\.com/, /weixin\.qq\.com/];
    return sensitivePatterns.some(pattern => pattern.test(content));
  }
}
