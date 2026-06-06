<template>
  <view class="index-page">
    <!-- 搜索栏 -->
    <JDSearch @click="goSearch" />

    <!-- 加载中：骨架屏 -->
    <view v-if="loading" class="skeleton-wrap">
      <view class="sk-banner" />
      <view class="sk-nav">
        <view v-for="n in 5" :key="n" class="sk-nav-item" />
      </view>
      <view class="sk-section">
        <view class="sk-title" />
        <view class="sk-grid">
          <view v-for="n in 4" :key="n" class="sk-card" />
        </view>
      </view>
    </view>

    <template v-else>
      <!-- 轮播图 -->
      <swiper class="banner-swiper" circular indicator-dots autoplay indicator-active-color="#E72522">
        <swiper-item v-for="item in banners" :key="item.id">
          <image :src="item.imageUrl" mode="aspectFill" class="banner-img" />
        </swiper-item>
      </swiper>

      <!-- 导航栏 -->
      <view class="nav-grid">
        <view
          v-for="nav in navs"
          :key="nav.id"
          class="nav-item jd-clickable"
          @click="handleNav(nav)"
        >
          <image :src="nav.imageUrl" mode="aspectFit" class="nav-icon" />
          <text class="nav-text">{{ nav.title }}</text>
        </view>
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
    </template>
    
    <FlyCart ref="flyCartRef" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getHomeConfig } from '@/api/marketing';
import { getRecommendProducts } from '@/api/product';
import FlyCart from '@/components/FlyCart/index.vue';
import JDProductCard from '@/components/JDProductCard/index.vue';
import JDSearch from '@/components/JDSearch/index.vue';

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
  } catch (err) {
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    // 延迟一小会儿关闭，防止闪烁
    setTimeout(() => {
        loading.value = false;
    }, 400);
  }
});

const handleNav = (nav: any) => {
  uni.navigateTo({ url: nav.linkUrl });
};

const goSearch = () => {
  uni.navigateTo({ url: '/pages/category/index' });
};

const goDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/product/detail?id=${id}` });
};
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.index-page {
  background-color: #f5f5f5;
  min-height: 100vh;
}

/* 骨架屏动画 */
.skeleton-wrap {
  padding: 0 0 20rpx;
  .sk-banner { width: 100%; height: 350rpx; background: #eee; animation: sk-blink 1.5s infinite; }
  .sk-nav { display: flex; padding: 30rpx 0; background: #fff; margin-bottom: 20rpx; justify-content: space-around;
    .sk-nav-item { width: 88rpx; height: 88rpx; border-radius: 50%; background: #eee; animation: sk-blink 1.5s infinite; }
  }
  .sk-section { padding: 0 24rpx;
    .sk-title { width: 200rpx; height: 40rpx; background: #eee; margin-bottom: 24rpx; border-radius: 4rpx; animation: sk-blink 1.5s infinite; }
    .sk-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20rpx;
        .sk-card { height: 450rpx; background: #fff; border-radius: 12px; animation: sk-blink 1.5s infinite; }
    }
  }
}

@keyframes sk-blink {
  0% { opacity: 1; }
  50% { opacity: 0.4; }
  100% { opacity: 1; }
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
  padding: 30rpx 0;
  margin-bottom: 20rpx;
}

.nav-item {
  width: 20%; // 5个一排
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10rpx 0;
  
  .nav-icon {
    width: 88rpx;
    height: 88rpx;
    margin-bottom: 12rpx;
  }
  
  .nav-text {
    font-size: 24rpx;
    color: #222222;
    font-weight: bold; // 遵循雷犀加粗规范
  }
}

.recommend-section {
  padding: 0 20rpx;
  .section-title { 
    font-size: 32rpx; 
    font-weight: 900; 
    padding: 24rpx 0; 
    color: #000000; // 遵循雷犀字体加深规范
  }
  .product-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx;
  }
}
</style>