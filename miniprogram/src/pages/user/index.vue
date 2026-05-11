<template>
  <view class="user-page">
    <view class="header">
      <image :src="userInfo.avatar" class="avatar" />
      <text class="nickname">{{ userInfo.nickname }}</text>
    </view>
    <view class="function-list">
      <NutCell title="地址管理" is-link @click="goTo('/pages/user/address')" />
      <NutCell title="我的优惠券" is-link @click="goTo('/pages/user/coupons')" />
      <NutCell title="售后记录" is-link @click="goTo('/pages/after-sales/list')" />
      <NutCell title="在线客服" is-link @click="goTo('/pages/chat/index')" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Cell as NutCell } from '@nutui/nutui';

const userInfo = ref({ nickname: '微信用户', avatar: '' });

const goTo = (url: string) => {
  uni.navigateTo({ url });
};
</script>

<style lang="scss" scoped>
.user-page {
  background-color: #f5f5f5;
  min-height: 100vh;
}

.header {
  height: 200rpx;
  background: linear-gradient(180deg, #ffefef 0%, #fff 100%);
  display: flex;
  align-items: center;
  padding: 0 32rpx;
  margin-bottom: 20rpx;

  .avatar {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    background-color: #eee;
    margin-right: 20rpx;
  }

  .nickname {
    font-size: 34rpx;
    font-weight: bold;
    color: #222;
  }
}

.function-list {
  :deep(.nut-cell) {
    height: 100rpx; // Approx 50pt
    padding: 0 32rpx; // 16px
    align-items: center;
    
    .nut-cell__title {
      font-size: 30rpx; // Approx 15pt
      color: #666;
    }
  }
}
</style>
