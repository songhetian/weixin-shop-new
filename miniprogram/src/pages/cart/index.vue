<template>
  <view class="cart-page">
    <view v-if="cartItems.length === 0" class="page-empty page-empty--fill">
      <text class="page-empty-title">购物车还是空的</text>
      <text class="page-empty-desc">去逛逛，把喜欢的商品加入购物车吧</text>
      <NutButton type="primary" color="#E72522" class="go-shop jd-clickable" @click="goShop">
        去逛逛
      </NutButton>
    </view>

    <view v-else class="list">
      <view v-for="item in cartItems" :key="item.id" class="cart-item">
        <image class="thumb" :src="item.product.thumbnail" mode="aspectFill" />
        <view class="info">
          <text class="name">{{ item.product.name }}</text>
          <text class="price">¥{{ item.sku?.price || item.product.price }}</text>
          <view class="qty">
            <uni-number-box :min="1" :value="item.quantity" @change="val => updateQty(item.id, val)" />
          </view>
        </view>
      </view>
    </view>

    <view class="footer" v-if="cartItems.length">
      <view class="total">
        <text class="total-label">合计</text>
        <text class="total-value">¥{{ total.toFixed(2) }}</text>
      </view>
      <NutButton 
        @click="goCheckout" 
        type="primary" 
        color="#E72522" 
        class="checkout"
      >
        去结算
      </NutButton>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { getCartList, updateCartItem } from '@/api/cart';
import { Button as NutButton } from '@nutui/nutui';

const cartItems = ref<any[]>([]);

onMounted(async () => {
  cartItems.value = await getCartList();
});

const total = computed(() => {
  return cartItems.value.reduce((sum, item) => 
    sum + (item.sku?.price || item.product.price) * item.quantity, 0);
});

const updateQty = async (id: string, qty: number) => {
  await updateCartItem(id, { quantity: qty });
  // 可按需在成功后重新拉取购物车，或做本地乐观更新
};

const goCheckout = () => {
  uni.navigateTo({ url: '/pages/order/checkout' });
};

const goShop = () => {
  uni.switchTab({ url: '/pages/index/index' });
};
</script>

<style lang="scss" scoped>
.cart-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20rpx;
  padding-bottom: 140rpx;
  box-sizing: border-box;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.cart-item {
  background: #fff;
  border-radius: 12rpx;
  padding: 16rpx;
  display: flex;
  gap: 16rpx;
}

.thumb {
  width: 160rpx;
  height: 160rpx;
  border-radius: 10rpx;
  background: #f2f2f2;
  flex-shrink: 0;
}

.info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}

.name {
  font-size: 28rpx;
  color: #222;
  font-weight: 600;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.price {
  margin-top: 10rpx;
  font-size: 32rpx;
  color: #E72522;
  font-weight: 700;
}

.qty {
  margin-top: 12rpx;
}

.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  padding: 16rpx 20rpx;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.total {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
}
.total-label {
  font-size: 26rpx;
  color: #666;
}
.total-value {
  font-size: 34rpx;
  color: #E72522;
  font-weight: 800;
}

.checkout {
  font-weight: 700;
  border-radius: 12rpx;
  height: 88rpx;
  border: none;
  padding: 0 28rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.go-shop {
  margin-top: 20rpx;
  font-weight: 700;
  border-radius: 12rpx;
  height: 88rpx;
  border: none;
  padding: 0 36rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
