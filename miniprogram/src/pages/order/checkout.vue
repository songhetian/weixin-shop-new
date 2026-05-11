<template>
  <view class="checkout-page">
    <!-- Address Box: Replaced with NutCell for better component usage -->
    <NutCell 
      :title="address ? `${address.name} ${address.phone}` : '选择收货地址'" 
      :desc="address ? `${address.province}${address.city}${address.county}${address.addressDetail}` : ''" 
      @click="chooseAddress"
      class="address-box-nut"
    >
      <!-- Custom content for address details if needed -->
      <template #icon v-if="address">
        <!-- Placeholder for an icon if required, e.M.g., location icon -->
      </template>
      <template #value v-if="address">
        <!-- Address details can be placed here or within desc -->
      </template>
    </NutCell>

    <view class="item-list">
      <view v-for="item in items" :key="item.productId" class="item">
        <text class="product-name">{{ item.name }} x {{ item.quantity }}</text>
        <text class="product-price">¥{{ item.subtotal }}</text>
      </view>
    </view>

    <view class="footer">
      <NutButton
        @click="submitOrder"
        type="primary"
        color="#E72522"
        class="submit-order-button"
        :disabled="submitting"
        :loading="submitting"
      >
        提交订单
      </NutButton>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { createOrder } from '@/api/order';
import { Button as NutButton, Cell as NutCell } from '@nutui/nutui';
import request from '@/utils/request';

const address = ref<any>(null);
const items = ref<any[]>([]); // 从购物车带入的数据
const submitting = ref(false);

const submitOrder = async () => {
  if (!address.value) return uni.showToast({ title: '请选择地址', icon: 'none' });
  
  try {
    submitting.value = true;
    const order = await createOrder({
      addressId: address.value.id,
      items: items.value.map(i => ({ productId: i.productId, skuId: i.skuId, quantity: i.quantity }))
    });

    // 开发环境下支持模拟支付
    if (process.env.NODE_ENV === 'development') {
      uni.showModal({
        title: '开发模式提示',
        content: '是否发起模拟支付？',
        success: async (res) => {
          if (res.confirm) {
            // 调用后端 Mock 接口
            await request({
              url: '/store/payments/mock',
              method: 'POST',
              data: { orderId: order.id }
            });
            uni.redirectTo({ 
              url: `/subPackages/order/pay-result?status=success&orderId=${order.id}&amount=${order.finalAmount}` 
            });
          } else {
            // 走正常微信支付流程 (Mocked params)
            await processRealPayment(order);
          }
        }
      });
    } else {
      await processRealPayment(order);
    }
  } catch (error) {
    console.error('下单失败:', error);
    uni.showToast({ title: '下单失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
};

const processRealPayment = async (order: any) => {
  try {
    // 1. 获取微信支付参数
    const payParams = await request({
      url: '/store/payments/wechat',
      method: 'POST',
      data: { orderId: order.id }
    });

    // 2. 发起支付
    uni.requestPayment({
      provider: 'wxpay',
      ...payParams,
      success: () => {
        uni.redirectTo({ 
          url: `/subPackages/order/pay-result?status=success&orderId=${order.id}&amount=${order.finalAmount}` 
        });
      },
      fail: () => {
        uni.redirectTo({ 
          url: `/subPackages/order/pay-result?status=fail&orderId=${order.id}` 
        });
      }
    });
  } catch (err) {
    uni.showToast({ title: '支付启动失败', icon: 'none' });
  }
};

const chooseAddress = () => {
  uni.chooseAddress({
    success: (res) => { address.value = res; }
  });
};
</script>

<style lang="scss" scoped>
.checkout-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20rpx;
  padding-bottom: 140rpx;
  box-sizing: border-box;
}

/* Styling for address box using NutCell */
.address-box-nut {
  background-color: white; /* White background */
  border-radius: 12rpx; /* JD spec: 12px for cards */
  margin-bottom: 20rpx;
  padding: 20rpx;
  /* NutCell might handle some of these styles by default */
}

/* Styling for address text within NutCell */
/* Ensure text colors and weights match JD spec for secondary text */
.address-box-nut .nut-cell__title,
.address-box-nut .nut-cell__label,
.address-box-nut .nut-cell__value {
  color: #666666; /* Secondary text color */
  font-size: 28rpx; /* Approx 14pt/15pt */
  font-weight: normal; /* Address details are not necessarily bold */
}
/* Specific styling for name/phone if needed */
.address-box-nut .nut-cell__title text {
  font-weight: normal;
}
.address-box-nut .nut-cell__value text {
  font-weight: normal;
}

.item-list {
  background: #fff;
  border-radius: 12rpx; /* JD spec: 12px for cards */
  padding: 20rpx;
  margin-bottom: 20rpx;
  .item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10rpx;
    .name {
      font-size: 28rpx; /* Approx 14pt/15pt */
      color: #222222; /* Primary text */
      font-weight: normal; /* Item name not necessarily bold */
    }
    .price {
      font-size: 32rpx; /* Spec: 17pt for prices, ~34rpx. Using 32rpx. */
      color: #E72522; /* Jingdong Red */
      font-weight: bold; /* Prices must be bold */
    }
  }
}

/* Styling for the primary submit button */
.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  padding: 16rpx 20rpx;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.06);
}
.submit-order-button {
  width: 100%;
  font-weight: 800;
  border-radius: 12rpx;
  height: 88rpx;
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
