<template>
  <view class="category-page">
    <scroll-view scroll-x class="tabs-scroll" :show-scrollbar="false">
      <view class="tabs-inner">
        <view
          v-for="tab in tabs"
          :key="tab.key"
          :class="['tab-pill', 'jd-clickable', activeTab === tab.key && 'tab-pill--active']"
          @click="onTabChange(tab.key)"
        >
          <text class="tab-pill-text">{{ tab.label }}</text>
        </view>
      </view>
    </scroll-view>

    <view v-if="loading && !products.length" class="skeleton-wrap">
      <view v-for="n in 6" :key="n" class="sk-card">
        <view class="sk-thumb" />
        <view class="sk-line sk-line--title" />
        <view class="sk-line sk-line--short" />
      </view>
    </view>

    <view v-else-if="!loading && !products.length" class="page-empty page-empty--fill">
      <text class="page-empty-title">暂无商品</text>
      <text class="page-empty-desc">换个排序试试，或稍后再来</text>
      <nut-button type="primary" class="jd-clickable" @click="loadProducts">刷新</nut-button>
    </view>

    <view v-else class="product-grid">
      <JDProductCard
        v-for="p in products"
        :key="p.id"
        :title="p.name"
        :price="p.price"
        :thumb="p.thumbnail"
        @click="goDetail(p.id)"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { getProductList, type ProductListParams } from '@/api/product';
import JDProductCard from '@/components/JDProductCard/index.vue';
import { Button as NutButton } from '@nutui/nutui';
import type { Product } from '@/types';

const tabs: { key: string; label: string; params: Partial<ProductListParams> }[] = [
  { key: 'default', label: '综合', params: {} },
  { key: 'price_asc', label: '低价优先', params: { sortBy: 'price', sortOrder: 'asc' } },
  { key: 'price_desc', label: '高价优先', params: { sortBy: 'price', sortOrder: 'desc' } },
  { key: 'new', label: '最新', params: { sortBy: 'createdAt', sortOrder: 'desc' } },
];

const activeTab = ref('default');
const products = ref<Product[]>([]);
const loading = ref(true);

function listFromResponse(res: any): Product[] {
  if (Array.isArray(res?.list)) return res.list;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res)) return res;
  return [];
}

async function loadProducts() {
  loading.value = true;
  try {
    const tab = tabs.find((t) => t.key === activeTab.value) || tabs[0];
    const res = await getProductList({
      page: 1,
      pageSize: 30,
      ...tab.params,
    });
    products.value = listFromResponse(res);
  } catch {
    products.value = [];
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
}

function onTabChange(key: string) {
  if (activeTab.value === key) return;
  activeTab.value = key;
}

watch(activeTab, () => {
  loadProducts();
});

onShow(() => {
  loadProducts();
});

const goDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/product/detail?id=${id}` });
};
</script>

<style lang="scss" scoped>
.category-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
}

.tabs-scroll {
  white-space: nowrap;
  background: #fff;
  border-bottom: 1rpx solid #eee;
}

.tabs-inner {
  display: inline-flex;
  padding: 20rpx 24rpx;
  gap: 16rpx;
}

.tab-pill {
  display: inline-flex;
  align-items: center;
  padding: 12rpx 28rpx;
  border-radius: 999rpx;
  background: #f5f5f5;
  &--active {
    background: rgba(231, 37, 34, 0.1);
    .tab-pill-text {
      color: #e72522;
      font-weight: 700;
    }
  }
}

.tab-pill-text {
  font-size: 26rpx;
  color: #666;
}

.skeleton-wrap {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  padding: 24rpx;
}

.sk-card {
  background: #fff;
  border-radius: 12rpx;
  padding: 16rpx;
}

.sk-thumb {
  width: 100%;
  padding-bottom: 100%;
  border-radius: 8rpx;
  background: linear-gradient(90deg, #eee 25%, #f5f5f5 50%, #eee 75%);
  background-size: 200% 100%;
  animation: sk 1.2s ease-in-out infinite;
}

.sk-line {
  height: 28rpx;
  border-radius: 6rpx;
  margin-top: 16rpx;
  background: #eee;
  &--title {
    width: 90%;
  }
  &--short {
    width: 50%;
    margin-top: 12rpx;
  }
}

@keyframes sk {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  padding: 24rpx;
}
</style>
