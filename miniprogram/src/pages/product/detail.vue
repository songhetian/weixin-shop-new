<template>
  <view class="product-detail">
    <view v-if="loading" class="detail-skeleton">
      <view class="sk-banner" />
      <view class="sk-card">
        <view class="sk-line sk-line--price" />
        <view class="sk-line sk-line--title" />
        <view class="sk-line" />
        <view class="sk-line sk-line--short" />
      </view>
    </view>

    <view v-else-if="loadError" class="page-empty page-empty--fill">
      <text class="page-empty-title">商品加载失败</text>
      <text class="page-empty-desc">请检查网络后重试</text>
      <nut-button type="primary" class="jd-clickable" @click="fetchProduct">重新加载</nut-button>
    </view>

    <template v-else>
      <view class="banner-wrap">
        <image
          :src="imageSrc"
          class="banner"
          mode="aspectFill"
          lazy-load
          @error="onBannerError"
        />
        <view v-if="imageBroken" class="banner-fallback">暂无图片</view>
      </view>
      <view class="info-card">
        <view class="price">¥{{ product.price }}</view>
        <view class="title text-ellipsis-2">{{ product.name }}</view>
        <view v-if="product.description" class="desc text-ellipsis-2">{{ product.description }}</view>
      </view>

      <view class="footer">
        <view class="icon-group">
          <view class="icon-item jd-clickable" @click="goToChat">
            <text>客服</text>
          </view>
          <view class="icon-item jd-clickable" @click="goToCart">
            <text>购物车</text>
          </view>
        </view>
        <view class="btn-group">
          <NutButton type="warning" class="jd-clickable" :loading="cartSubmitting" @click="handleAddToCart">
            加入购物车
          </NutButton>
          <NutButton type="primary" class="jd-clickable" @click="buyNow">立即购买</NutButton>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { getProductDetail } from '@/api/product';
import { addToCart as addToCartApi } from '@/api/cart';
import { Button as NutButton } from '@nutui/nutui';

const product = ref<Record<string, any>>({});
const loading = ref(true);
const loadError = ref(false);
const imageBroken = ref(false);
const cartSubmitting = ref(false);
const productId = ref('');

const imageSrc = computed(() => {
  if (imageBroken.value) return '';
  return product.value.thumbnail || '';
});

async function fetchProduct() {
  if (!productId.value) {
    loading.value = false;
    loadError.value = true;
    return;
  }
  loading.value = true;
  loadError.value = false;
  imageBroken.value = false;
  try {
    const res = await getProductDetail(productId.value);
    product.value = res || {};
  } catch {
    product.value = {};
    loadError.value = true;
  } finally {
    loading.value = false;
  }
}

onLoad((query: Record<string, string>) => {
  productId.value = query.id || '';
  fetchProduct();
});

const onBannerError = () => {
  imageBroken.value = true;
};

const goToChat = () => {
  const { id, name, price, thumbnail } = product.value;
  uni.navigateTo({
    url: `/pages/chat/index?productId=${id}&title=${encodeURIComponent(name || '')}&price=${price ?? ''}&image=${encodeURIComponent(thumbnail || '')}`,
  });
};

const goToCart = () => {
  uni.switchTab({ url: '/pages/cart/index' });
};

const handleAddToCart = async () => {
  if (!product.value.id) return;
  cartSubmitting.value = true;
  try {
    await addToCartApi({ productId: product.value.id, quantity: 1 });
    uni.showToast({ title: '已加入购物车', icon: 'success' });
  } catch {
    /* toast from interceptor */
  } finally {
    cartSubmitting.value = false;
  }
};

const buyNow = () => {
  if (!product.value.id) return;
  uni.navigateTo({ url: `/subPackages/order/checkout?productId=${product.value.id}` });
};
</script>

<style lang="scss" scoped>
.product-detail {
  padding-bottom: 120rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.detail-skeleton {
  .sk-banner {
    width: 100%;
    height: 750rpx;
    background: linear-gradient(90deg, #e8e8e8 25%, #f3f3f3 50%, #e8e8e8 75%);
    background-size: 200% 100%;
    animation: sk 1.2s ease-in-out infinite;
  }
  .sk-card {
    margin-top: 20rpx;
    background: #fff;
    padding: 30rpx;
  }
  .sk-line {
    height: 36rpx;
    border-radius: 8rpx;
    background: #eee;
    margin-bottom: 20rpx;
    &--price {
      width: 40%;
      height: 48rpx;
    }
    &--title {
      width: 92%;
    }
    &--short {
      width: 55%;
    }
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

.banner-wrap {
  position: relative;
  width: 100%;
  height: 750rpx;
  background: #eaeaea;
}

.banner {
  width: 100%;
  height: 100%;
  display: block;
}

.banner-fallback {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  color: #999;
  background: #eaeaea;
}

.info-card {
  background: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
  .price {
    color: #fa2c19;
    font-size: 48rpx;
    font-weight: bold;
    margin-bottom: 20rpx;
  }
  .title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 15rpx;
  }
  .desc {
    font-size: 26rpx;
    color: #666;
    line-height: 1.6;
  }
}

.footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  min-height: 100rpx;
  background: #fff;
  display: flex;
  align-items: center;
  padding: 12rpx 20rpx;
  padding-bottom: calc(12rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.icon-group {
  display: flex;
  margin-right: 30rpx;
  .icon-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-right: 40rpx;
    text {
      font-size: 20rpx;
      color: #666;
      margin-top: 5rpx;
    }
  }
}

.btn-group {
  flex: 1;
  display: flex;
  gap: 20rpx;
  :deep(.nut-button) {
    flex: 1;
  }
}

</style>
