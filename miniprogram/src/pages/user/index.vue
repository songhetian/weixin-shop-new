<template>
  <view class="user-page">
    <view class="header">
      <image :src="userInfo.avatar || '/static/default-avatar.png'" class="avatar" />
      <view class="user-info">
        <text class="nickname">{{ userInfo.nickname }}</text>
        <text class="user-type">普通会员</text>
      </view>
    </view>

    <!-- 订单状态区 -->
    <view class="order-status-card jd-card">
      <view class="card-title" @click="goTo('/subPackages/order/list')">
        <text class="title-text">我的订单</text>
        <text class="all-orders">查看全部订单 ></text>
      </view>
      <view class="status-grid">
        <view class="status-item jd-clickable" @click="goTo('/subPackages/order/list?status=PENDING_PAYMENT')">
          <view class="status-icon">💳</view>
          <text class="status-text">待付款</text>
        </view>
        <view class="status-item jd-clickable" @click="goTo('/subPackages/order/list?status=PENDING_SHIPMENT')">
          <view class="status-icon">📦</view>
          <text class="status-text">待发货</text>
        </view>
        <view class="status-item jd-clickable" @click="goTo('/subPackages/order/list?status=SHIPPED')">
          <view class="status-icon">🚚</view>
          <text class="status-text">待收货</text>
        </view>
        <view class="status-item jd-clickable" @click="goTo('/pages/after-sales/list')">
          <view class="status-icon">🛠️</view>
          <text class="status-text">退换/售后</text>
        </view>
      </view>
    </view>

    <view class="function-list jd-card">
      <NutCell title="收货地址" is-link @click="goTo('/pages/user/address')" class="jd-cell" />
      <NutCell title="优惠券" is-link @click="goTo('/pages/user/coupons')" class="jd-cell" />
      <NutCell title="在线客服" is-link @click="goTo('/pages/chat/index')" class="jd-cell" />
      <NutCell title="关于我们" is-link @click="goTo('/pages/about')" class="jd-cell" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Cell as NutCell } from '@nutui/nutui';

const userInfo = ref({ nickname: '微信用户', avatar: '' });

const goTo = (url: string) => {
  if (url.includes('list')) {
      uni.navigateTo({ url });
  } else {
      uni.navigateTo({ url });
  }
};
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.user-page {
  background-color: $jd-bg-page;
  min-height: 100vh;
  padding: 0 24rpx;
}

.header {
  height: 240rpx;
  display: flex;
  align-items: center;
  padding: 0 10rpx;

  .avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    background-color: #ddd;
    margin-right: 24rpx;
    border: 4rpx solid #fff;
  }

  .user-info {
    display: flex;
    flex-direction: column;
  }

  .nickname {
    font-size: 36rpx;
    font-weight: 900;
    color: #000000;
  }
  
  .user-type {
    font-size: 24rpx;
    color: #64748b;
    margin-top: 8rpx;
    font-weight: bold;
  }
}

.order-status-card {
  background: #fff;
  border-radius: $jd-radius-card;
  padding: 24rpx;
  margin-bottom: 24rpx;
  
  .card-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 24rpx;
    border-bottom: 1rpx solid #f5f5f5;
    
    .title-text { font-size: 30rpx; font-weight: 900; color: #000; }
    .all-orders { font-size: 24rpx; color: #64748b; font-weight: bold; }
  }
}

.status-grid {
  display: flex;
  padding-top: 24rpx;
  
  .status-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    
    .status-icon { font-size: 48rpx; margin-bottom: 12rpx; }
    .status-text { font-size: 24rpx; color: #334155; font-weight: bold; }
  }
}

.function-list {
  background: #fff;
  border-radius: $jd-radius-card;
  overflow: hidden;
  margin-bottom: 40rpx;
  
  :deep(.jd-cell) {
    height: 110rpx;
    padding: 0 24rpx;
    align-items: center;
    border-bottom: 0.5px solid #f5f5f5;
    
    &:last-child {
        border-bottom: none;
    }
    
    .nut-cell__title {
      font-size: 28rpx;
      color: #000;
      font-weight: bold;
    }
  }
}
</style>
