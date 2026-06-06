import { createSSRApp } from 'vue';
import App from './App.vue';
import { createPinia } from 'pinia';
// 不再全局引入 NutUI 和其 CSS

export function createApp() {
  const app = createSSRApp(App);
  const pinia = createPinia();

  // 使用 Pinia
  app.use(pinia);

  // app.use(NutUI); // 移除全局引入

  return {
    app,
  };
}
