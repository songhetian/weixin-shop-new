<template>
  <view class="index-page">
    <!-- 轮播图 -->
    <swiper class="banner-swiper" circular indicator-dots autoplay>
      <swiper-item v-for="item in banners" :key="item.id">
        <image :src="item.imageUrl" mode="aspectFill" class="banner-img" />
      </swiper-item>
    </swiper>

    <!-- 导航栏 -->
    <view class="nav-grid">
      <view v-for="nav in navs" :key="nav.id" class="nav-item" @click="handleNav(nav)">
        <image :src="nav.imageUrl" mode="aspectFit" class="nav-icon" />
        <text class="nav-text">{{ nav.title }}</text>
      </view>
    </view>

    <!-- 推荐商品 -->
    <view class="recommend-section">
      <view class="section-title">精选推荐</view>
      <view class="product-grid">
        <view v-for="product in products" :key="product.id" class="product-card" @click="handleAddToCart($event, product)">
          <image :src="product.thumbnail" mode="aspectFill" />
          <text class="product-name">{{ product.name }}</text>
          <text class="product-price">¥{{ product.price }}</text>
        </view>
      </view>
    </view>
    
    <FlyCart ref="flyCartRef" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getHomeConfig } from '@/api/marketing';
import { getRecommendProducts } from '@/api/product';
import FlyCart from '@/components/FlyCart/index.vue';

const banners = ref<any[]>([]);
const navs = ref<any[]>([]);
const products = ref<any[]>([]);
const flyCartRef = ref();

const handleAddToCart = (e: any, product: any) => {
  flyCartRef.value.fly(e);
  // 这里后续对接加入购物车接口
};

const handleNav = (nav: any) => {
  uni.navigateTo({ url: nav.linkUrl });
};

const goDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/product/detail?id=${id}` });
};
</script>

<style lang="scss" scoped>
.index-page {
  background-color: #f5f5f5;
  min-height: 100vh;
}

.banner-swiper {
  height: 350rpx;
  width: 100%;
  .banner-img { width: 100%; height: 100%; }
}

.nav-grid {
  display: flex;
  flex-wrap: wrap;
  background: #fff;
  padding: 20rpx 0;
  margin-bottom: 20rpx;
  .nav-item {
    width: 25%;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 10rpx 0;
    .nav-icon { width: 80rpx; height: 80rpx; }
    .nav-text { font-size: 24rpx; margin-top: 10rpx; }
  }
}

.recommend-section {
  padding: 0 20rpx;
  .section-title { font-size: 32rpx; font-weight: bold; padding: 20rpx 0; }
  .product-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx;
    .product-card {
      background: #fff;
      border-radius: 10rpx;
      padding: 10rpx;
      image { width: 100%; height: 300rpx; }
      .product-price { color: red; font-weight: bold; }
    }
  }
}
</style>
