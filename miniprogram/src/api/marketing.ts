/**
 * 营销配置相关 API
 */
import request from '@/utils/request';

/**
 * 获取首页配置（Banner, Nav, Recommendations）
 */
export function getHomeConfig(type?: string) {
  return request.get<any[]>('/store/home-config', { type });
}
