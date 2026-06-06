<template>
  <view class="checkout-page">
    <!-- 收货地址 -->
    <view class="address-section jd-card jd-clickable" @click="chooseAddress">
      <view v-if="address" class="address-info">
        <view class="user-meta">
          <text class="name">{{ address.userName || address.name }}</text>
          <text class="phone">{{ address.telNumber || address.phone }}</text>
        </view>
        <view class="address-detail">
          {{ address.provinceName || address.province }}{{ address.cityName || address.city }}{{ address.countyName || address.county }}{{ address.detailInfo || address.addressDetail }}
        </view>
      </view>
      <view v-else class="address-empty">
        <text class="plus-icon">+</text>
        <text class="empty-text">选择收货地址</text>
      </view>
      <view class="arrow-icon">></view>
    </view>

    <!-- 商品列表 -->
    <view class="product-section jd-card">
      <view v-for="item in items" :key="item.productId" class="product-item">
        <image :src="item.thumbnail" mode="aspectFill" class="thumb" />
        <view class="info">
          <text class="name text-ellipsis-2">{{ item.name }}</text>
          <view class="price-row">
            <text class="price">¥{{ item.price }}</text>
            <text class="qty">x{{ item.quantity }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 金额明细 -->
    <view class="summary-section jd-card">
      <view class="summary-item">
        <text class="label">商品总额</text>
        <text class="val">¥{{ totalAmount.toFixed(2) }}</text>
      </view>
      <view class="summary-item">
        <text class="label">运费</text>
        <text class="val">¥0.00</text>
      </view>
      <view class="summary-item">
        <text class="label">优惠券</text>
        <text class="val val--red">-¥0.00</text>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="footer">
      <view class="total-bar">
        <text class="label">实付款:</text>
        <text class="currency">¥</text>
        <text class="amount">{{ totalAmount.toFixed(2) }}</text>
      </view>
      <NutButton
        @click="submitOrder"
        type="primary"
        color="#E72522"
        class="submit-btn jd-clickable"
        :disabled="submitting"
        :loading="submitting"
      >
        提交订单
      </NutButton>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { createOrder } from '@/api/order';
import { Button as NutButton } from '@nutui/nutui';
import request from '@/utils/request';

const address = ref<any>(null);
const items = ref<any[]>([]); 
const submitting = ref(false);

const totalAmount = computed(() => {
  return items.value.reduce((sum, item) => sum + (item.price * item.quantity), 0);
});

onMounted(() => {
    // 模拟从购物车带入数据，后续应通过 store 或路由参数获取
    const pages = getCurrentPages();
    const prevPage = pages[pages.length - 2];
    if (prevPage && (prevPage as any).$vm.cartItems) {
        items.value = (prevPage as any).$vm.cartItems.filter((i: any) => i.selected);
    }
});

const submitOrder = async () => {
  if (!address.value) return uni.showToast({ title: '请选择地址', icon: 'none' });
  if (items.value.length === 0) return uni.showToast({ title: '商品列表为空', icon: 'none' });
  
  // 物理触感反馈
  uni.vibrateShort({ type: 'medium' });

  try {
    submitting.value = true;
    const order = await createOrder({
      addressId: address.value.id || 'mock-id',
      items: items.value.map(i => ({ productId: i.productId, skuId: i.skuId, quantity: i.quantity }))
    });

    if (process.env.NODE_ENV === 'development') {
      uni.showModal({
        title: '模拟支付',
        content: '是否发起模拟支付？',
        success: async (res) => {
          if (res.confirm) {
            await request({
              url: '/store/payments/mock',
              method: 'POST',
              data: { orderId: order.id }
            });
            uni.redirectTo({ 
              url: `/subPackages/order/pay-result?status=success&orderId=${order.id}&amount=${order.finalAmount}` 
            });
          } else {
            await processRealPayment(order);
          }
        }
      });
    } else {
      await processRealPayment(order);
    }
  } catch (error) {
    uni.showToast({ title: '下单失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
};

const processRealPayment = async (order: any) => {
  try {
    const payParams = await request.post('/store/payments/wechat', { orderId: order.id });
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
    success: (res) => { address.value = res; },
    fail: () => {
        // Fallback or user denied
    }
  });
};
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.checkout-page {
  min-height: 100vh;
  background: $jd-bg-page;
  padding: 24rpx;
  padding-bottom: 160rpx;
}

.address-section {
  background: #fff;
  padding: 32rpx;
  display: flex;
  align-items: center;
  position: relative;
  margin-bottom: 24rpx;
  
  &::before {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 4rpx;
    background: repeating-linear-gradient(-45deg, #ff6c6c, #ff6c6c 20rpx, #fff 20rpx, #fff 40rpx, #1989fa 40rpx, #1989fa 60rpx, #fff 60rpx, #fff 80rpx);
  }

  .address-info {
    flex: 1;
    .user-meta {
      display: flex;
      align-items: baseline;
      gap: 16rpx;
      margin-bottom: 12rpx;
      .name { font-size: 34rpx; font-weight: 900; color: #000; }
      .phone { font-size: 28rpx; font-weight: bold; color: #64748b; }
    }
    .address-detail {
      font-size: 26rpx;
      color: #334155;
      font-weight: 500;
      line-height: 1.5;
    }
  }
  
  .address-empty {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 16rpx;
      .plus-icon { font-size: 40rpx; color: $jd-red; }
      .empty-text { font-size: 30rpx; font-weight: bold; color: #000; }
  }
  
  .arrow-icon { color: #94a3b8; font-size: 32rpx; }
}

.product-section {
    background: #fff;
    padding: 24rpx;
    margin-bottom: 24rpx;
    .product-item {
        display: flex;
        gap: 20rpx;
        margin-bottom: 24rpx;
        &:last-child { margin-bottom: 0; }
        .thumb { width: 140rpx; height: 140rpx; border-radius: 8rpx; flex-shrink: 0; background: #f5f5f5; }
        .info { flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
        .name { font-size: 28rpx; font-weight: bold; color: #000; }
        .price-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            .price { font-size: 30rpx; font-weight: 900; color: #000; }
            .qty { font-size: 24rpx; color: #64748b; font-weight: bold; }
        }
    }
}

.summary-section {
    background: #fff;
    padding: 24rpx;
    .summary-item {
        display: flex;
        justify-content: space-between;
        margin-bottom: 16rpx;
        &:last-child { margin-bottom: 0; }
        .label { font-size: 26rpx; color: #64748b; font-weight: bold; }
        .val { font-size: 26rpx; color: #000; font-weight: 900; 
            &--red { color: $jd-red; }
        }
    }
}

.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  padding: 20rpx 32rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 100;
  
  .total-bar {
      display: flex;
      align-items: baseline;
      .label { font-size: 26rpx; font-weight: bold; color: #000; margin-right: 8rpx; }
      .currency { font-size: 24rpx; color: $jd-red; font-weight: 900; margin-right: 2rpx; }
      .amount { font-size: 44rpx; color: $jd-red; font-weight: 900; }
  }
}

.submit-btn {
  font-weight: 900 !important;
  border-radius: 44rpx !important;
  height: 88rpx !important;
  border: none !important;
  padding: 0 56rpx !important;
  font-size: 32rpx !important;
}
</style>
