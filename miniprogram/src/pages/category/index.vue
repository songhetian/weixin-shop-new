<template>
  <view class="category-page">
    <!-- 搜索栏 -->
    <JDSearch @click="goSearch" />

    <view class="filter-bar">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        :class="['filter-item', activeTab === tab.key && 'filter-item--active']"
        @click="onTabChange(tab.key)"
      >
        <text class="filter-text">{{ tab.label }}</text>
      </view>
    </view>

    <scroll-view
      scroll-y
      class="product-scroll"
      @scrolltolower="loadMore"
      enable-back-to-top
      enhanced
      :show-scrollbar="false"
    >
      <view v-if="loading && !products.length" class="skeleton-wrap">
        <view v-for="n in 6" :key="n" class="sk-card">
          <view class="sk-thumb" />
          <view class="sk-line sk-line--title" />
          <view class="sk-line sk-line--short" />
        </view>
      </view>

      <view v-else-if="!loading && !products.length" class="page-empty page-empty--fill">
        <view class="empty-icon">🔍</view>
        <text class="page-empty-title">暂无商品</text>
        <text class="page-empty-desc">换个排序试试，或稍后再来</text>
        <nut-button type="primary" class="jd-clickable" @click="loadProducts(true)">刷新</nut-button>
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
      
      <!-- 高性能加载状态 -->
      <view class="load-status" v-if="products.length > 0">
          <view v-if="loading" class="loading-wrap">
              <view class="spinner" />
              <text>加载更多商品...</text>
          </view>
          <view v-else-if="noMore" class="no-more">—— 已经到底啦 ——</view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { getProductList, type ProductListParams } from '@/api/product';
import JDProductCard from '@/components/JDProductCard/index.vue';
import JDSearch from '@/components/JDSearch/index.vue';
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
const page = ref(1);
const noMore = ref(false);

function listFromResponse(res: any): Product[] {
  if (Array.isArray(res?.list)) return res.list;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res)) return res;
  return [];
}

async function loadProducts(refresh = false) {
  if (loading.value && !refresh) return;
  if (noMore.value && !refresh) return;

  if (refresh) {
      page.value = 1;
      noMore.value = false;
  }

  loading.value = true;
  try {
    const tab = tabs.find((t) => t.key === activeTab.value) || tabs[0];
    const res = await getProductList({
      page: page.value,
      pageSize: 20,
      ...tab.params,
    });
    const newList = listFromResponse(res);
    
    if (refresh) {
        products.value = newList;
    } else {
        products.value = [...products.value, ...newList];
    }

    if (newList.length < 20) {
        noMore.value = true;
    } else {
        page.value++;
    }
  } catch {
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
}

function onTabChange(key: string) {
  if (activeTab.value === key) return;
  activeTab.value = key;
  loadProducts(true);
}

const loadMore = () => {
    loadProducts();
};

onShow(() => {
  loadProducts(true);
});

const goSearch = () => {
  console.log('Go search');
};

const goDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/product/detail?id=${id}` });
};
</script>

<style lang="scss" scoped>
.category-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.filter-bar {
  display: flex;
  background: #fff;
  border-bottom: 1rpx solid #eeeeee;
  padding: 0 24rpx;
  height: 88rpx;
  align-items: center;
  flex-shrink: 0;
}

.filter-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  position: relative;
  
  &--active {
    .filter-text {
      color: #e72522;
      font-weight: 900;
    }
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 40rpx;
      height: 4rpx;
      background: #e72522;
      border-radius: 2rpx;
    }
  }
}

.filter-text {
  font-size: 28rpx;
  color: #000000;
  font-weight: bold;
}

.product-scroll {
    flex: 1;
    overflow: hidden;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  padding: 24rpx;
}

.load-status {
    padding: 40rpx 0;
    .loading-wrap {
        display: flex; align-items: center; justify-content: center; gap: 16rpx;
        font-size: 24rpx; color: #64748b; font-weight: bold;
        .spinner { width: 30rpx; height: 30rpx; border: 4rpx solid #cbd5e1; border-top-color: #64748b; border-radius: 50%; animation: spin 0.8s linear infinite; }
    }
    .no-more { text-align: center; font-size: 24rpx; color: #cbd5e1; font-weight: bold; }
}

@keyframes spin { to { transform: rotate(360deg); } }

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
  &--title { width: 90%; }
  &--short { width: 50%; margin-top: 12rpx; }
}

@keyframes sk {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>