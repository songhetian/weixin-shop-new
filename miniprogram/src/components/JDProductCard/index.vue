<template>
  <NutCard
    :title="title"
    :price="price"
    class="jd-product-card jd-clickable"
    @click="$emit('click')"
  >
    <template #left>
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
    </template>

    <template #price>
      <text class="price-text">¥{{ price }}</text>
    </template>

    <template #title>
      <text class="title-text">{{ title }}</text>
    </template>
  </NutCard>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { Card as NutCard } from '@nutui/nutui';

const props = defineProps<{
  title: string;
  price: string | number;
  thumb: string;
}>();

defineEmits(['click']);

const imgBroken = ref(false);

watch(
  () => props.thumb,
  () => {
    imgBroken.value = false;
  },
);

const displayThumb = computed(() => (props.thumb || '').trim());
</script>

<style lang="scss" scoped>
.jd-product-card {
  background: #fff !important;
  border-radius: 12rpx !important;
  padding: 10rpx !important;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;

  :deep(.nut-card__left) {
    width: 100%;
    height: 0;
    padding-bottom: 100%;
    position: relative;
  }

  .thumb-wrap {
    position: absolute;
    inset: 0;
    border-radius: 6rpx;
    overflow: hidden;
    background: #eaeaea;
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
    color: #999;
    background: #eaeaea;
  }

  .title-text {
    font-size: 28rpx;
    color: #222;
    font-weight: bold;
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
    font-size: 32rpx;
    color: #E72522;
    font-weight: bold;
    margin-top: 10rpx;
    width: 100%;
    text-align: left;
  }
}
</style>
