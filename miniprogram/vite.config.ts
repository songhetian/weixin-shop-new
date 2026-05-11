import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [uni()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      // 兼容 @nutui/icons-vue 对 Vue openBlock 的导出依赖。
      // uni-mp-vue 默认注入的 vue.runtime.esm.js 在当前环境中不导出 openBlock。
      'vue': resolve(__dirname, '../node_modules/vue/dist/vue.runtime.esm-bundler.js'),
      // 强制使用 icons-vue 的 UMD 入口，避免其 ESM 入口依赖的 runtime 导出不匹配。
      '@nutui/icons-vue': resolve(__dirname, '../node_modules/@nutui/icons-vue/dist/lib/index.umd.js'),
    },
  },
  server: {
    port: Number(process.env.MINI_PORT) || 3002,
    host: '0.0.0.0',
    open: false,
  },
  build: {
    target: 'es2015',
    cssTarget: 'chrome61',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
});
