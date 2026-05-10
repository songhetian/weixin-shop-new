<template>
  <view class="product-card" @click="emit('click', product.id)">
    <image :src="product.thumbnail" mode="aspectFill" />
    <view class="content">
      <text class="name">{{ product.name }}</text>
      <text class="price">¥{{ product.price }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps<{ product: any }>();
const emit = defineEmits(['click']);
</script>

<style lang="scss" scoped>
.product-card {
  background: #fff;
  border-radius: 10rpx;
  padding: 10rpx;
  image { width: 100%; height: 300rpx; }
  .name { display: block; font-size: 28rpx; }
  .price { color: red; font-weight: bold; }
}
</style>
