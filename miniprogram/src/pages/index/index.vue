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
      <NutButton
        v-for="nav in navs"
        :key="nav.id"
        @click="handleNav(nav)"
        plain
        color="#666666"
        class="nav-item-button jd-clickable"
      >
        <template #icon>
          <image :src="nav.imageUrl" mode="aspectFit" class="nav-icon" />
        </template>
        <template #default>
          <text class="nav-text">{{ nav.title }}</text>
        </template>
      </NutButton>
    </view>

    <!-- 推荐商品 -->
    <view class="recommend-section">
      <view class="section-title">精选推荐</view>
      <view class="product-grid">
        <JDProductCard
          v-for="product in products"
          :key="product.id"
          :title="product.name"
          :price="product.price"
          :thumb="product.thumbnail"
          @click="goDetail(product.id)"
        />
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
import JDProductCard from '@/components/JDProductCard/index.vue';
import { Button as NutButton } from '@nutui/nutui';

const banners = ref<any[]>([]);
const navs = ref<any[]>([]);
const products = ref<any[]>([]);
const loading = ref(true);
const flyCartRef = ref();

onMounted(async () => {
  try {
    const [homeConfig, recommendData] = await Promise.all([
      getHomeConfig(),
      getRecommendProducts()
    ]);
    banners.value = homeConfig.banners;
    navs.value = homeConfig.navs;
    products.value = recommendData.items;
  } finally {
    loading.value = false;
  }
});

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
.skeleton-container {
  padding: 20rpx;
  .nav-skeleton {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-around;
    padding: 30rpx 0;
    gap: 40rpx;
  }
  .product-skeleton {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx;
    margin-top: 30rpx;
  }
}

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
}

/* Styling for NutButton to mimic nav-item and JD secondary button */
.nav-item-button {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10rpx 5rpx !important;
  margin: 5rpx;
  background-color: white !important;
  border: 1px solid #666666 !important;
  border-radius: 6rpx !important;
  height: auto !important;
  font-weight: bold;
}

.nav-item-button .nav-icon {
  width: 80rpx;
  height: 80rpx;
  margin-bottom: 10rpx;
}
.nav-item-button .nav-text {
  font-size: 24rpx;
  color: #666666;
}

.recommend-section {
  padding: 0 20rpx;
  .section-title { font-size: 32rpx; font-weight: bold; padding: 20rpx 0; color: #222222; }
  .product-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx;
  }
}
</style>
