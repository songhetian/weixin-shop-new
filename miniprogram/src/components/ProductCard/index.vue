<template>
  <view class="product-card" @click="emit('click', product.id)">
    <image :src="product.thumbnail" mode="aspectFill" />
    <view class="content">
      <text class="name text-primary font-bold">{{ product.name }}</text>
      <text class="price text-jd-red font-bold">¥{{ product.price }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps<{ product: any }>();
const emit = defineEmits(['click']);
</script>

<style lang="scss" scoped>
@import '@/styles/app-vars.scss';

.product-card {
  background: #fff;
  border-radius: $radius-card;
  padding: 10rpx;
  image { width: 100%; height: 300rpx; }
  .content { padding: 10rpx; }
  .name { display: block; font-size: 28rpx; margin-bottom: 8rpx; }
  .price { font-size: 32rpx; }
}
</style>
