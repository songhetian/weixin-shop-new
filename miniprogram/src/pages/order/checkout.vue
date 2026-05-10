<template>
  <view class="checkout-page">
    <view class="address-box" @click="chooseAddress">
      <text v-if="address">{{ address.name }} {{ address.phone }}</text>
      <text v-else>选择收货地址</text>
    </view>

    <view class="item-list">
      <view v-for="item in items" :key="item.productId" class="item">
        <text>{{ item.name }} x {{ item.quantity }}</text>
        <text>¥{{ item.subtotal }}</text>
      </view>
    </view>

    <button @click="submitOrder" class="submit-btn">提交订单</button>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { createOrder } from '@/api/order';

const address = ref<any>(null);
const items = ref<any[]>([]); // 从购物车带入的数据

const submitOrder = async () => {
  if (!address.value) return uni.showToast({ title: '请选择地址', icon: 'none' });
  
  const order = await createOrder({
    addressId: address.value.id,
    items: items.value.map(i => ({ productId: i.productId, skuId: i.skuId, quantity: i.quantity }))
  });
  
  // 模拟支付
  uni.requestPayment({
    provider: 'wxpay',
    ...order.paymentParams,
    success: () => uni.redirectTo({ url: '/pages/order/list' })
  });
};

const chooseAddress = () => {
  uni.chooseAddress({
    success: (res) => { address.value = res; }
  });
};
</script>
