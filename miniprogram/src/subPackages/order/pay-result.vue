<template>
  <view class="pay-result-page">
    <view class="content">
      <view class="status-icon">
        <text v-if="success" class="status-symbol success">✓</text>
        <text v-else class="status-symbol fail">×</text>
      </view>
      <text class="status-text">{{ success ? '支付成功' : '支付失败' }}</text>
      <text v-if="amount" class="amount">¥{{ amount }}</text>
    </view>

    <view class="action-buttons">
      <NutButton type="primary" class="action-btn action-btn--primary jd-clickable" @click="viewOrder">
        查看订单
      </NutButton>
      <NutButton plain class="action-btn action-btn--plain jd-clickable" @click="backHome">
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
  uni.redirectTo({ url: `/subPackages/order/detail?id=${orderId.value}` });
};

const backHome = () => {
  uni.switchTab({ url: '/pages/index/index' });
};
</script>

<style lang="scss" scoped>
.pay-result-page {
  padding: 80rpx 48rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #fff;
  min-height: 100vh;

  .content {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 80rpx;

    .status-icon {
      margin-bottom: 32rpx;
    }

    .status-text {
      font-size: 40rpx;
      font-weight: bold;
      color: #222;
      margin-bottom: 16rpx;
    }

    .amount {
      font-size: 48rpx;
      color: #E72522;
      font-weight: bold;
    }
  }

  .action-buttons {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 24rpx;
  }
}

.action-btn {
  width: 100%;
  height: 88rpx;
  border-radius: 6rpx;
  font-weight: bold;
}

.action-btn--primary {
  background: #e72522 !important;
  border: none !important;
}

.action-btn--plain {
  color: #666 !important;
  border-color: #666 !important;
  font-weight: normal;
}

.status-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-symbol {
  font-size: 120rpx;
  font-weight: 700;
  line-height: 1;
}

.status-symbol.success {
  color: #E72522;
}

.status-symbol.fail {
  color: #999;
}
</style>
