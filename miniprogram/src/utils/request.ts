/**
 * HTTP 请求封装
 * 基于 uni.request 封装，支持拦截器、自动 Token 处理等
 */

import type { ApiResponse } from '@/types';

// 请求配置接口
export interface RequestConfig {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  data?: any;
  header?: Record<string, string>;
  timeout?: number;
  showLoading?: boolean;
  loadingText?: string;
  showError?: boolean;
}

// 响应拦截器类型
type ResponseInterceptor = (response: ApiResponse) => ApiResponse | Promise<ApiResponse>;

// 请求拦截器类型
type RequestInterceptor = (config: RequestConfig) => RequestConfig | Promise<RequestConfig>;

class Request {
  private baseURL: string;
  private timeout: number;
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];

  constructor() {
    // 从环境变量获取 API 基础地址
    this.baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
    this.timeout = 30000; // 默认超时 30 秒

    // 注册默认拦截器
    this.setupDefaultInterceptors();
  }

  /**
   * 设置默认拦截器
   */
  private setupDefaultInterceptors() {
    // 请求拦截器：添加 Token
    this.addRequestInterceptor(async (config) => {
      const token = uni.getStorageSync('token');
      if (token) {
        config.header = {
          ...config.header,
          Authorization: `Bearer ${token}`,
        };
      }
      return config;
    });

    // 响应拦截器：统一错误处理
    this.addResponseInterceptor(async (response) => {
      const { code, message } = response;

      // 成功响应
      if (code === 200 || code === 0) {
        return response;
      }

      // Token 过期或无效
      if (code === 401) {
        uni.removeStorageSync('token');
        uni.removeStorageSync('userInfo');
        uni.showToast({
          title: '登录已过期，请重新登录',
          icon: 'none',
        });
        // 跳转到登录页
        setTimeout(() => {
          uni.reLaunch({
            url: '/pages/login/index',
          });
        }, 1500);
        throw new Error(message || '登录已过期');
      }

      // 权限不足
      if (code === 403) {
        uni.showToast({
          title: message || '权限不足',
          icon: 'none',
        });
        throw new Error(message || '权限不足');
      }

      // 其他错误
      throw new Error(message || '请求失败');
    });
  }

  /**
   * 添加请求拦截器
   */
  addRequestInterceptor(interceptor: RequestInterceptor) {
    this.requestInterceptors.push(interceptor);
  }

  /**
   * 添加响应拦截器
   */
  addResponseInterceptor(interceptor: ResponseInterceptor) {
    this.responseInterceptors.push(interceptor);
  }

  /**
   * 执行请求拦截器
   */
  private async runRequestInterceptors(config: RequestConfig): Promise<RequestConfig> {
    let finalConfig = config;
    for (const interceptor of this.requestInterceptors) {
      finalConfig = await interceptor(finalConfig);
    }
    return finalConfig;
  }

  /**
   * 执行响应拦截器
   */
  private async runResponseInterceptors(response: ApiResponse): Promise<ApiResponse> {
    let finalResponse = response;
    for (const interceptor of this.responseInterceptors) {
      finalResponse = await interceptor(finalResponse);
    }
    return finalResponse;
  }

  /**
   * 发起请求
   */
  async request<T = any>(config: RequestConfig): Promise<T> {
    const {
      url,
      method = 'GET',
      data,
      header = {},
      timeout = this.timeout,
      showLoading = false,
      loadingText = '加载中...',
      showError = true,
    } = config;

    // 执行请求拦截器
    const finalConfig = await this.runRequestInterceptors({
      url,
      method,
      data,
      header,
      timeout,
      showLoading,
      loadingText,
      showError,
    });

    // 显示加载提示
    if (showLoading) {
      uni.showLoading({
        title: loadingText,
        mask: true,
      });
    }

    try {
      // 发起请求
      const response = await new Promise<ApiResponse<T>>((resolve, reject) => {
        uni.request({
          url: `${this.baseURL}${finalConfig.url}`,
          method: finalConfig.method as any,
          data: finalConfig.data,
          header: {
            'Content-Type': 'application/json',
            ...finalConfig.header,
          },
          timeout: finalConfig.timeout,
          success: (res) => {
            // 检查 HTTP 状态码
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(res.data as ApiResponse<T>);
            } else {
              reject(new Error(`HTTP ${res.statusCode}: ${res.errMsg}`));
            }
          },
          fail: (err) => {
            reject(new Error(err.errMsg || '网络请求失败'));
          },
        });
      });

      // 执行响应拦截器
      const finalResponse = await this.runResponseInterceptors(response);

      return finalResponse.data;
    } catch (error: any) {
      // 显示错误提示
      if (showError) {
        uni.showToast({
          title: error.message || '请求失败',
          icon: 'none',
          duration: 2000,
        });
      }
      throw error;
    } finally {
      // 隐藏加载提示
      if (showLoading) {
        uni.hideLoading();
      }
    }
  }

  /**
   * GET 请求
   */
  get<T = any>(url: string, data?: any, config?: Partial<RequestConfig>): Promise<T> {
    return this.request<T>({
      url,
      method: 'GET',
      data,
      ...config,
    });
  }

  /**
   * POST 请求
   */
  post<T = any>(url: string, data?: any, config?: Partial<RequestConfig>): Promise<T> {
    return this.request<T>({
      url,
      method: 'POST',
      data,
      ...config,
    });
  }

  /**
   * PUT 请求
   */
  put<T = any>(url: string, data?: any, config?: Partial<RequestConfig>): Promise<T> {
    return this.request<T>({
      url,
      method: 'PUT',
      data,
      ...config,
    });
  }

  /**
   * DELETE 请求
   */
  delete<T = any>(url: string, data?: any, config?: Partial<RequestConfig>): Promise<T> {
    return this.request<T>({
      url,
      method: 'DELETE',
      data,
      ...config,
    });
  }

  /**
   * PATCH 请求
   */
  patch<T = any>(url: string, data?: any, config?: Partial<RequestConfig>): Promise<T> {
    return this.request<T>({
      url,
      method: 'PATCH',
      data,
      ...config,
    });
  }
}

// 导出单例
export const request = new Request();

// 导出默认实例
export default request;
