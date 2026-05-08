/**
 * 认证相关 API
 */

import request from '@/utils/request';
import type { UserInfo } from '@/types';

// 登录响应
export interface LoginResponse {
  token: string;
  userInfo: UserInfo;
}

// 微信登录参数
export interface WechatLoginParams {
  code: string;
  encryptedData?: string;
  iv?: string;
}

// 手机号登录参数
export interface PhoneLoginParams {
  phone: string;
  code: string;
}

/**
 * 微信一键登录
 */
export function wechatLogin(data: WechatLoginParams) {
  return request.post<LoginResponse>('/store/auth/wechat-login', data, {
    showLoading: true,
    loadingText: '登录中...',
  });
}

/**
 * 手机号登录
 */
export function phoneLogin(data: PhoneLoginParams) {
  return request.post<LoginResponse>('/store/auth/phone-login', data, {
    showLoading: true,
    loadingText: '登录中...',
  });
}

/**
 * 发送验证码
 */
export function sendSmsCode(phone: string) {
  return request.post('/store/auth/send-code', { phone }, {
    showLoading: true,
    loadingText: '发送中...',
  });
}

/**
 * 获取用户信息
 */
export function getUserInfo() {
  return request.get<UserInfo>('/store/auth/profile');
}

/**
 * 更新用户信息
 */
export function updateUserInfo(data: Partial<UserInfo>) {
  return request.put<UserInfo>('/store/auth/profile', data);
}

/**
 * 退出登录
 */
export function logout() {
  return request.post('/store/auth/logout');
}
