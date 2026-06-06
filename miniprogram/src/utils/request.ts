import { useUserStore } from '@/store/user';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
const API_PREFIX = '/api/v1';

function resolveUrl(url: string): string {
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  // 确保 url 格式正确，添加 api 前缀
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  const finalPath = cleanPath.startsWith(API_PREFIX) ? cleanPath : `${API_PREFIX}${cleanPath}`;
  return `${BASE_URL.replace(/\/$/, '')}${finalPath}`;
}

function genIdempotencyKey(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export interface RequestExtra {
  showLoading?: boolean;
  loadingText?: string;
  header?: Record<string, string>;
}

export interface RequestConfig extends RequestExtra {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  data?: Record<string, any>;
}

type RequestInterceptor = (config: RequestConfig & { method: string; header: Record<string, string> }) => void;
type ResponseSuccessInterceptor = (response: UniApp.RequestSuccessCallbackResult) => any;
type ResponseFailInterceptor = (error: UniApp.GeneralCallbackResult) => any;

const requestInterceptors: RequestInterceptor[] = [];
const responseSuccessInterceptors: ResponseSuccessInterceptor[] = [];
const responseFailInterceptors: ResponseFailInterceptor[] = [];

function applyMutatingIdempotency(
  method: string,
  header: Record<string, string>,
): Record<string, string> {
  const m = method.toUpperCase();
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(m)) return header;
  const next = { ...header };
  const has =
    next['X-Idempotency-Key'] ||
    next['x-idempotency-key'] ||
    next['X-IDEMPOTENCY-KEY'];
  if (!has) {
    next['X-Idempotency-Key'] = genIdempotencyKey();
  }
  return next;
}

function coreRequest<T = any>(config: RequestConfig): Promise<T> {
  const method = (config.method || 'GET').toUpperCase();
  let header: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(config.header || {}),
  };
  header = applyMutatingIdempotency(method, header);

  const merged: RequestConfig & { method: string; header: Record<string, string> } = {
    ...config,
    method,
    header,
  };

  requestInterceptors.forEach((fn) => {
    fn(merged);
  });

  if (merged.showLoading) {
    uni.showLoading({ title: merged.loadingText || '加载中...', mask: true });
  }

  return new Promise((resolve, reject) => {
    uni.request({
      url: resolveUrl(merged.url),
      method: merged.method as any,
      data: merged.data,
      header: merged.header,
      success: (res) => {
        if (merged.showLoading) {
          uni.hideLoading();
        }
        try {
          let out: any = res;
          for (const fn of responseSuccessInterceptors) {
            out = fn(out);
          }
          resolve(out as T);
        } catch (e) {
          reject(e);
        }
      },
      fail: (err) => {
        if (merged.showLoading) {
          uni.hideLoading();
        }
        responseFailInterceptors.forEach((fn) => {
          try {
            fn(err);
          } catch {
            /* ignore */
          }
        });
        reject(err);
      },
    });
  });
}

const request = Object.assign(
  (config: RequestConfig) => coreRequest(config),
  {
    get<T = any>(url: string, data?: any, extra?: RequestExtra) {
      return coreRequest<T>({ url, method: 'GET', data, ...extra });
    },
    post<T = any>(url: string, data?: any, extra?: RequestExtra) {
      return coreRequest<T>({ url, method: 'POST', data, ...extra });
    },
    put<T = any>(url: string, data?: any, extra?: RequestExtra) {
      return coreRequest<T>({ url, method: 'PUT', data, ...extra });
    },
    patch<T = any>(url: string, data?: any, extra?: RequestExtra) {
      return coreRequest<T>({ url, method: 'PATCH', data, ...extra });
    },
    delete<T = any>(url: string, data?: any, extra?: RequestExtra) {
      return coreRequest<T>({ url, method: 'DELETE', data, ...extra });
    },
    interceptors: {
      request: {
        use(fn: RequestInterceptor) {
          requestInterceptors.push(fn);
        },
      },
      response: {
        use(onFulfilled?: ResponseSuccessInterceptor, onRejected?: ResponseFailInterceptor) {
          if (onFulfilled) responseSuccessInterceptors.push(onFulfilled);
          if (onRejected) responseFailInterceptors.push(onRejected);
        },
      },
    },
  },
);

// 不需要 Token 的接口白名单
const PUBLIC_URLS = [
  '/store/home-config',
  '/store/products',
  '/store/products/recommend',
  '/store/auth/wechat-login',
  '/store/auth/phone-login'
];

function isPublicUrl(url: string): boolean {
  // 移除可能存在的查询参数进行匹配
  const path = url.split('?')[0];
  console.log('Checking public URL (path):', path);
  return PUBLIC_URLS.some(p => path.endsWith(p));
}

request.interceptors.request.use((config) => {
  const userStore = useUserStore();
  
  // 只有非白名单接口才强制校验 Token
  if (userStore.token && !isPublicUrl(config.url)) {
    config.header = {
      ...config.header,
      Authorization: `Bearer ${userStore.token}`,
    };
  }
});

request.interceptors.response.use(
  (response) => {
    const { statusCode, data } = response;

    if (statusCode >= 400) {
      if (statusCode === 401) {
        const userStore = useUserStore();
        userStore.clearUserInfo();
        
        // 获取当前页面栈，避免死循环跳转
        const pages = getCurrentPages();
        const currentPage = pages.length > 0 ? pages[pages.length - 1] : null;
        
        if (currentPage && (currentPage as any).route !== 'pages/login/index') {
          uni.navigateTo({ url: '/pages/login/index' });
        }
        throw data;
      }
      
      const errorMsg = (data as any)?.message || '服务器繁忙，请稍后再试';
      uni.showToast({ title: errorMsg, icon: 'none' });
      throw data;
    }

    return data;
  },
  (error) => {
    uni.showToast({ title: '网络连接异常', icon: 'none' });
    return Promise.reject(error);
  },
);

export default request;
