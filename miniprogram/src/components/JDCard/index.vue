<template>
  <view class="jd-card jd-clickable" @click="$emit('click')">
    <slot />
  </view>
</template>

<script setup lang="ts">
defineEmits(['click']);
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.jd-card {
  background: $jd-bg-card;
  border-radius: $jd-radius-card; // 12px
  border: 0.5px solid $jd-border-color; // #EEEEEE
  padding: 0; // 内部由组件控制
  overflow: hidden;
  box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.06); // 轻微阴影
  transition: transform 0.2s ease;
}
</style>
