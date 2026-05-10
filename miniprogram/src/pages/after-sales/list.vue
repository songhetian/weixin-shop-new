<template>
  <view class="after-sales-page">
    <view v-for="item in list" :key="item.id" class="item" @click="goDetail(item.id)">
      <text>{{ item.afterSaleNo }}</text>
      <text>{{ item.status }}</text>
    </view>
    <button @click="apply">申请售后</button>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getAfterSalesList } from '@/api/after-sales';

const list = ref<any[]>([]);

onMounted(async () => {
  list.value = await getAfterSalesList();
});

const apply = () => uni.navigateTo({ url: '/pages/after-sales/apply' });
const goDetail = (id: string) => uni.navigateTo({ url: `/pages/after-sales/detail?id=${id}` });
</script>
