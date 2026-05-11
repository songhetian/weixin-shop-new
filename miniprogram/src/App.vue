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
/* 全局样式 */
page {
  background-color: #F5F5F5;
  font-size: 28rpx;
  line-height: 1.5;
  color: #222222;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica, Segoe UI, Arial, Roboto, 'PingFang SC', 'miui', 'Hiragino Sans GB', 'Microsoft Yahei', sans-serif;
}

/* 京东规范点击反馈 */
.jd-clickable {
  transition: transform 0.2s ease;
  &:active {
    transform: scale(0.96) !important;
    opacity: 0.9;
  }
}

/* 全局覆盖 NutUI 组件样式 - 确保统一设计 */

/* 1. 按钮统一 */
.nut-button {
  transition: transform 0.2s ease !important;
  font-weight: bold !important;
  border-radius: 6rpx !important;
  height: 44pt !important; // 默认规范高度
  
  &:active {
    transform: scale(0.96) !important;
  }
  
  &.nut-button--primary {
    background: #E72522 !important;
    border-color: #E72522 !important;
  }
  
  &.nut-button--plain {
    background: #fff !important;
    color: #666 !important;
    border-color: #666 !important;
    font-weight: normal !important;
  }
}

/* 2. 单元格统一 (列表项) */
.nut-cell {
  height: 100rpx !important; // 50pt
  padding: 0 32rpx !important; // 16px
  border-radius: 12rpx !important;
  
  .nut-cell__title {
    color: #666 !important;
    font-size: 30rpx !important;
  }
}

/* 3. 卡片统一 */
.nut-card {
  border-radius: 12rpx !important;
  background: #fff !important;
}

/* 重置样式 */
* {
  box-sizing: border-box;
}

/* 通用类 */
.container {
  padding: 20rpx;
}

.flex {
  display: flex;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.text-center {
  text-align: center;
}

.text-right {
  text-align: right;
}

.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.text-ellipsis-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 列表 / 页面空态（可与页面内 padding 组合使用） */
.page-empty {
  padding: 80rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 12rpx;
}

.page-empty-title {
  font-size: 30rpx;
  color: #666;
  font-weight: 600;
}

.page-empty-desc {
  font-size: 26rpx;
  color: #999;
  line-height: 1.5;
  max-width: 560rpx;
}

/* 占满可视区域，便于列表页 / Tab 页垂直居中 */
.page-empty--fill {
  min-height: calc(100vh - 240rpx);
  box-sizing: border-box;
}
</style>
