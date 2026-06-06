<template>
  <view class="pay-result-page">
    <view class="content">
      <view class="status-icon">
        <view v-if="success" class="icon-circle success">✓</view>
        <view v-else class="icon-circle fail">×</view>
      </view>
      <text class="status-text">{{ success ? '支付成功' : '支付失败' }}</text>
      <view v-if="amount" class="amount-wrap">
        <text class="currency">¥</text>
        <text class="amount-val">{{ amount }}</text>
      </view>
      <text class="desc">{{ success ? '您的订单已支付成功，我们将尽快为您发货' : '支付遇到问题，请尝试重新支付' }}</text>
    </view>

    <view class="action-buttons">
      <NutButton 
        type="primary" 
        class="action-btn btn-primary jd-clickable" 
        @click="viewOrder"
      >
        查看订单
      </NutButton>
      <NutButton 
        plain 
        class="action-btn btn-plain jd-clickable" 
        @click="backHome"
      >
        返回首页
      </NutButton>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { Button as NutButton } from '@nutui/nutui';

const success = ref(true);
const orderId = ref('');
const amount = ref('');

onLoad((options: any) => {
  success.value = options.status !== 'fail';
  orderId.value = options.orderId || '';
  amount.value = options.amount || '';
});

const viewOrder = () => {
  // 修正跳转路径
  uni.redirectTo({ url: `/subPackages/order/list` });
};

const backHome = () => {
  uni.switchTab({ url: '/pages/index/index' });
};
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.pay-result-page {
  padding: 100rpx 60rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #fff;
  min-height: 100vh;
}

.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 100rpx;
  width: 100%;

  .status-icon {
    margin-bottom: 40rpx;
    
    .icon-circle {
        width: 120rpx;
        height: 120rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 60rpx;
        font-weight: bold;
        color: #fff;
        
        &.success { background: $jd-red; }
        &.fail { background: #94a3b8; }
    }
  }

  .status-text {
    font-size: 44rpx;
    font-weight: 900;
    color: #000;
    margin-bottom: 24rpx;
  }

  .amount-wrap {
    display: flex;
    align-items: baseline;
    color: $jd-red;
    margin-bottom: 32rpx;
    .currency { font-size: 32rpx; font-weight: 900; margin-right: 4rpx; }
    .amount-val { font-size: 64rpx; font-weight: 900; }
  }
  
  .desc {
      font-size: 28rpx;
      color: #64748b;
      text-align: center;
      font-weight: bold;
      line-height: 1.6;
  }
}

.action-buttons {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.action-btn {
  width: 100%;
  height: 88rpx !important;
  border-radius: 44rpx !important;
  font-weight: 900 !important;
  font-size: 32rpx !important;
}

.btn-primary {
  background: $jd-red !important;
  border: none !important;
  color: #fff !important;
}

.btn-plain {
  background: #fff !important;
  color: #000 !important;
  border: 2rpx solid #e2e8f0 !important;
}
</style>
