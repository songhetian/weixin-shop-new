<script setup lang="ts">
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app';

onLaunch(() => {
  console.log('App Launch');
});

onShow(() => {
  console.log('App Show');
});

onHide(() => {
  console.log('App Hide');
});
</script>

<style lang="scss">
@import './styles/app-global.scss';

/* 剩余通用辅助类 */
view, scroll-view, text, swiper, swiper-item, image, input, textarea, button { box-sizing: border-box; }
.container { padding: 20rpx; }
.flex { display: flex; }
.flex-center { display: flex; align-items: center; justify-content: center; }
.flex-between { display: flex; align-items: center; justify-content: space-between; }
.text-center { text-align: center; }
.text-right { text-align: right; }
.text-ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.text-ellipsis-2 { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; text-overflow: ellipsis; }

/* 列表 / 页面空态 */
.page-empty { padding: 80rpx 40rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 12rpx; }
.page-empty-title { font-size: 30rpx; color: #666; font-weight: 600; }
.page-empty-desc { font-size: 26rpx; color: #999; line-height: 1.5; max-width: 560rpx; }
.page-empty--fill { min-height: calc(100vh - 240rpx); box-sizing: border-box; }
</style>
