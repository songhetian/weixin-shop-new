<template>
  <view class="cart-page">
    <view v-for="item in cartItems" :key="item.id" class="cart-item">
      <image :src="item.product.thumbnail" mode="aspectFill" />
      <view class="info">
        <text class="name">{{ item.product.name }}</text>
        <text class="price">¥{{ item.sku?.price || item.product.price }}</text>
        <uni-number-box :min="1" :value="item.quantity" @change="val => updateQty(item.id, val)" />
      </view>
    </view>
    <view class="footer">
      <text>合计: ¥{{ total }}</text>
      <button @click="goCheckout">去结算</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { getCart, updateQuantity } from '@/api/cart';

const cartItems = ref<any[]>([]);

onMounted(async () => {
  const res = await getCart();
  cartItems.value = res.items;
});

const total = computed(() => {
  return cartItems.value.reduce((sum, item) => 
    sum + (item.sku?.price || item.product.price) * item.quantity, 0);
});

const updateQty = async (id: string, qty: number) => {
  await updateQuantity(id, qty);
};

const goCheckout = () => {
  uni.navigateTo({ url: '/pages/order/checkout' });
};
</script>
