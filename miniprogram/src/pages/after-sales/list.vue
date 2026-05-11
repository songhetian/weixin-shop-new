<template>
  <view class="after-sales-page">
    <view v-if="list.length === 0" class="page-empty page-empty--fill">
      <text class="page-empty-title">暂无售后记录</text>
      <text class="page-empty-desc">订单有问题可申请售后</text>
      <NutButton type="primary" color="#E72522" class="jd-clickable apply-btn" @click="apply">
        申请售后
      </NutButton>
    </view>

    <template v-else>
      <view v-for="item in list" :key="item.id" class="item" @click="goDetail(item.id)">
        <text class="item-no text-ellipsis">{{ item.afterSaleNo }}</text>
        <text class="item-status">{{ item.status }}</text>
      </view>
      <view class="footer-action">
        <NutButton type="primary" color="#E72522" class="jd-clickable apply-btn" @click="apply">
          申请售后
        </NutButton>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getAfterSalesList } from '@/api/after-sales';
import { Button as NutButton } from '@nutui/nutui';

const list = ref<any[]>([]);

onMounted(async () => {
  list.value = await getAfterSalesList();
});

const apply = () => uni.navigateTo({ url: '/pages/after-sales/apply' });
const goDetail = (id: string) => uni.navigateTo({ url: `/pages/after-sales/detail?id=${id}` });
</script>

<style lang="scss" scoped>
.after-sales-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 24rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  background: #fff;
  border: 1rpx solid #e8e8e8;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
}

.item-no {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #222;
  font-weight: 600;
}

.item-status {
  flex-shrink: 0;
  font-size: 26rpx;
  color: #666;
}

.footer-action {
  margin-top: 24rpx;
}

.apply-btn {
  font-weight: 700;
  border-radius: 12rpx;
  border: none;
}
</style>
