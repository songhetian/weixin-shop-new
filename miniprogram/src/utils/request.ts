import request from '@/utils/request';
import { useUserStore } from '@/store/user';

// 拦截器逻辑 - 确保请求带上 Token
request.interceptors.request.use((config) => {
  const userStore = useUserStore();
  if (userStore.token) {
    config.header = {
      ...config.header,
      Authorization: `Bearer ${userStore.token}`,
    };
  }
  return config;
});

export default request;
