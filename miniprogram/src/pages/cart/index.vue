<template>
  <view class="cart-page">
    <!-- 顶部操作栏 -->
    <view class="cart-header" v-if="cartItems.length > 0">
      <text class="title">共{{ cartItems.length }}件宝贝</text>
      <text class="manage-btn jd-clickable" @click="isManageMode = !isManageMode">
        {{ isManageMode ? '完成' : '管理' }}
      </text>
    </view>

    <view v-if="cartItems.length === 0" class="page-empty page-empty--fill">
      <view class="empty-icon">🛒</view>
      <text class="page-empty-title">购物车还是空的</text>
      <text class="page-empty-desc">去逛逛，把喜欢的商品加入购物车吧</text>
      <NutButton type="primary" color="#E72522" class="go-shop jd-clickable" @click="goShop">
        去逛逛
      </NutButton>
    </view>

    <scroll-view v-else scroll-y class="list-scroll">
      <view class="list">
        <view v-for="item in cartItems" :key="item.id" class="cart-item jd-card">
          <view class="checkbox-wrap" @click="toggleItem(item)">
            <view :class="['checkbox', item.selected && 'checkbox--active']">
              <text v-if="item.selected" class="check-icon">✓</text>
            </view>
          </view>
          <image class="thumb" :src="item.product.thumbnail" mode="aspectFill" @click="goDetail(item.product.id)" />
          <view class="info">
            <text class="name" @click="goDetail(item.product.id)">{{ item.product.name }}</text>
            <view class="sku-tag" v-if="item.sku?.name">{{ item.sku.name }}</view>
            <view class="price-row">
              <text class="price">¥{{ item.sku?.price || item.product.price }}</text>
              <view class="qty">
                <uni-number-box :min="1" :value="item.quantity" @change="val => updateQty(item.id, val)" />
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="footer" v-if="cartItems.length">
      <view class="all-check" @click="toggleAll">
        <view :class="['checkbox', isAllSelected && 'checkbox--active']">
          <text v-if="isAllSelected" class="check-icon">✓</text>
        </view>
        <text class="check-label">全选</text>
      </view>
      
      <template v-if="!isManageMode">
        <view class="total">
          <text class="total-label">合计:</text>
          <text class="total-value">¥{{ total.toFixed(2) }}</text>
        </view>
        <NutButton 
          @click="goCheckout" 
          type="primary" 
          color="#E72522" 
          class="checkout jd-clickable"
          :loading="checkoutLoading"
        >
          去结算({{ selectedCount }})
        </NutButton>
      </template>
      
      <template v-else>
        <view class="total"></view>
        <view class="manage-actions">
           <NutButton plain class="action-btn jd-clickable" @click="handleBatchDelete">删除</NutButton>
           <NutButton plain class="action-btn jd-clickable" color="#64748b">移入收藏</NutButton>
        </view>
      </template>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { getCartList, updateCartItem, removeCartItem } from '@/api/cart';
import { Button as NutButton } from '@nutui/nutui';

const cartItems = ref<any[]>([]);
const isManageMode = ref(false);
const checkoutLoading = ref(false);

const loadCart = async () => {
  const res = await getCartList();
  cartItems.value = res.map((item: any) => ({ ...item, selected: true }));
};

onMounted(loadCart);

const total = computed(() => {
  return cartItems.value
    .filter(item => item.selected)
    .reduce((sum, item) => 
      sum + (item.sku?.price || item.product.price) * item.quantity, 0);
});

const selectedCount = computed(() => {
  return cartItems.value.filter(item => item.selected).length;
});

const isAllSelected = computed(() => {
  return cartItems.value.length > 0 && cartItems.value.every(item => item.selected);
});

const toggleItem = (item: any) => {
  item.selected = !item.selected;
};

const toggleAll = () => {
  const target = !isAllSelected.value;
  cartItems.value.forEach(item => item.selected = target);
};

const updateQty = async (id: string, qty: number) => {
  await updateCartItem(id, { quantity: qty });
};

const handleBatchDelete = async () => {
    const selectedIds = cartItems.value.filter(i => i.selected).map(i => i.id);
    if (selectedIds.length === 0) return uni.showToast({ title: '未选中商品', icon: 'none' });
    
    uni.showModal({
        title: '确认删除',
        content: `确定要从购物车删除这 ${selectedIds.length} 件商品吗？`,
        success: async (res) => {
            if (res.confirm) {
                for (const id of selectedIds) {
                    await removeCartItem(id);
                }
                loadCart();
                isManageMode.value = false;
            }
        }
    });
};

const goCheckout = async () => {
  if (selectedCount.value === 0) {
    uni.showToast({ title: '请选择商品', icon: 'none' });
    return;
  }
  checkoutLoading.value = true;
  setTimeout(() => {
    checkoutLoading.value = false;
    uni.navigateTo({ url: '/subPackages/order/checkout' });
  }, 300);
};

const goShop = () => {
  uni.switchTab({ url: '/pages/index/index' });
};

const goDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/product/detail?id=${id}` });
};
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.cart-page {
  min-height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.cart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 32rpx;
    background: #fff;
    
    .title { font-size: 28rpx; color: #000; font-weight: 900; }
    .manage-btn { font-size: 28rpx; color: #64748b; font-weight: bold; }
}

.list-scroll {
    flex: 1;
    overflow: hidden;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 24rpx;
  padding-bottom: 160rpx;
}

.cart-item {
  background: #fff;
  border-radius: $jd-radius-card;
  padding: 24rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.checkbox-wrap {
    padding: 10rpx;
}

.checkbox {
    width: 40rpx;
    height: 40rpx;
    border: 2rpx solid #cccccc;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    
    &--active {
        background: $jd-red;
        border-color: $jd-red;
    }
    
    .check-icon {
        color: #fff;
        font-size: 24rpx;
        font-weight: bold;
    }
}

.thumb {
  width: 180rpx;
  height: 180rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
  flex-shrink: 0;
}

.info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  height: 180rpx;
}

.name {
  font-size: 28rpx;
  color: #000000;
  font-weight: 900;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.sku-tag {
    font-size: 22rpx;
    color: #64748b;
    background: #f1f5f9;
    padding: 4rpx 12rpx;
    border-radius: 4rpx;
    display: inline-block;
    margin-top: 8rpx;
    font-weight: bold;
}

.price-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: auto;
}

.price {
  font-size: 36rpx;
  color: $jd-red;
  font-weight: 900;
}

.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  padding: 20rpx 32rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  z-index: 100;
}

.all-check {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-right: 20rpx;
    
    .check-label {
        font-size: 26rpx;
        color: #000;
        font-weight: bold;
    }
}

.total {
  flex: 1;
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  margin-right: 24rpx;
}
.total-label {
  font-size: 26rpx;
  color: #000;
  font-weight: bold;
  margin-right: 8rpx;
}
.total-value {
  font-size: 40rpx;
  color: $jd-red;
  font-weight: 900;
}

.checkout {
  font-weight: 900 !important;
  border-radius: 44rpx !important;
  height: 88rpx !important;
  border: none !important;
  padding: 0 40rpx !important;
  font-size: 30rpx !important;
}

.manage-actions {
    display: flex;
    gap: 16rpx;
    .action-btn {
        height: 70rpx !important;
        border-radius: 35rpx !important;
        font-size: 26rpx !important;
        padding: 0 32rpx !important;
    }
}

.go-shop {
  margin-top: 32rpx;
  font-weight: 900;
  border-radius: 12rpx;
  height: 88rpx;
  border: none;
  padding: 0 48rpx;
}
</style>