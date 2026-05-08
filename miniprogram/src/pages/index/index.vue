<template>
  <view class="index-page">
    <view class="container">
      <text class="title">微信小程序商城 - 首页</text>
      <text class="subtitle">UniApp + NutUI</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const title = ref('微信小程序商城');
</script>

<style lang="scss" scoped>
.index-page {
  padding: 40rpx;

  .container {
    text-align: center;
  }

  .title {
    display: block;
    font-size: 36rpx;
    font-weight: bold;
    margin-bottom: 20rpx;
  }

  .subtitle {
    display: block;
    font-size: 28rpx;
    color: #666;
  }
}
</style>
