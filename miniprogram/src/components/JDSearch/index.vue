<template>
  <view class="jd-search-container" :style="{ backgroundColor: bgColor }">
    <view class="search-bar" :style="{ borderRadius: radius + 'px' }">
      <view class="search-icon-wrap">
        <text class="search-icon">🔍</text>
      </view>
      <input
        class="search-input"
        type="text"
        :placeholder="placeholder"
        placeholder-style="color: #999999"
        disabled
        @click="$emit('click')"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
interface Props {
  placeholder?: string;
  bgColor?: string;
  radius?: number;
}

withDefaults(defineProps<Props>(), {
  placeholder: '搜索您想要的商品',
  bgColor: '#ffffff',
  radius: 16,
});

defineEmits(['click']);
</script>

<style lang="scss" scoped>
.jd-search-container {
  padding: 16rpx 24rpx;
  display: flex;
  align-items: center;
}

.search-bar {
  flex: 1;
  height: 64rpx;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  padding: 0 24rpx;
}

.search-icon-wrap {
  margin-right: 12rpx;
  display: flex;
  align-items: center;
}

.search-icon {
  font-size: 28rpx;
  color: #999;
}

.search-input {
  flex: 1;
  font-size: 26rpx;
  color: #222;
}
</style>
