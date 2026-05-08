import { createSSRApp } from 'vue';
import App from './App.vue';
import { createPinia } from 'pinia';
// 引入 NutUI 组件库
import NutUI from '@nutui/nutui';
import '@nutui/nutui/dist/style.css';

export function createApp() {
  const app = createSSRApp(App);
  const pinia = createPinia();

  // 使用 Pinia
  app.use(pinia);

  // 使用 NutUI
  app.use(NutUI);

  return {
    app,
  };
}
