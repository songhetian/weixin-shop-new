<template>
  <JDCard @click="$emit('click')">
    <view class="thumb-wrap">
      <image
        v-if="!imgBroken && displayThumb"
        :src="displayThumb"
        mode="aspectFill"
        lazy-load
        class="thumb-img"
        @error="imgBroken = true"
      />
      <view v-else class="thumb-placeholder">暂无图</view>
    </view>
    <view class="content">
      <text class="title-text">{{ title }}</text>
      <text class="price-text">¥{{ price }}</text>
    </view>
  </JDCard>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import JDCard from '../JDCard/index.vue';

const props = defineProps<{
  title: string;
  price: string | number;
  thumb: string;
}>();

defineEmits(['click']);

const imgBroken = ref(false);
const displayThumb = computed(() => (props.thumb || '').trim());
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.thumb-wrap {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: $jd-radius-card; // 规范：大卡片圆角
  overflow: hidden;
  background: $jd-bg-page;
  position: relative;
}

.thumb-img {
  width: 100%;
  height: 100%;
  display: block;
}

.thumb-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: $jd-text-tertiary;
  background: $jd-bg-page;
}

.content { 
  padding: 16rpx; 
}

.title-text {
  font-size: 30rpx;
  color: #000000; // 强制纯黑
  font-weight: 900; // 强制极粗
  margin-top: 12rpx;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
  width: 100%;
}

.price-text {
  font-size: 36rpx; // 略微放大
  color: $jd-red;
  font-weight: 900; // 强制极粗
  margin-top: 10rpx;
  display: block;
}
</style>
