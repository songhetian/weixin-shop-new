<template>
  <view class="order-list-page">
    <!-- 搜索栏 -->
    <view class="search-section">
      <JDSearch placeholder="搜索订单号/商品名称" @click="handleSearch" />
    </view>

    <!-- 状态筛选 -->
    <view class="filter-tabs">
      <view
        v-for="tab in statusTabs"
        :key="tab.value"
        :class="['tab-item', activeStatus === tab.value && 'tab-item--active']"
        @click="onStatusChange(tab.value)"
      >
        <text class="tab-text">{{ tab.label }}</text>
      </view>
    </view>

    <!-- 快捷日期按钮组 -->
    <view class="date-quick-group">
      <view
        v-for="date in dateOptions"
        :key="date.value"
        :class="['date-btn', activeDate === date.value && 'date-btn--active']"
        @click="onDateChange(date.value)"
      >
        <text class="date-btn-text">{{ date.label }}</text>
      </view>
    </view>

    <scroll-view
      scroll-y
      class="list-scroll"
      @scrolltolower="loadMore"
      enable-back-to-top
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
    >
      <view v-if="orders.length > 0" class="order-cards">
        <view v-for="order in orders" :key="order.id" class="order-card-wrap">
          <view class="mock-order-card jd-card jd-clickable" @click="goDetail(order.id)">
            <view class="card-header">
              <text class="order-no">订单号: {{ order.orderNo }}</text>
              <text :class="['status-tag', order.status === 'CANCELLED' && 'status-tag--gray']">
                {{ getStatusText(order.status) }}
              </text>
            </view>
            <view class="card-body">
              <view v-for="item in order.items" :key="item.id" class="product-info">
                <image :src="item.thumbnail" class="thumb" mode="aspectFill" />
                <view class="details">
                  <text class="name text-ellipsis-2">{{ item.productName || item.name }}</text>
                  <text class="sku">{{ item.skuName || '默认规格' }}</text>
                </view>
                <view class="price-qty">
                  <text class="price">¥{{ item.price }}</text>
                  <text class="qty">x{{ item.quantity }}</text>
                </view>
              </view>
            </view>
            <view class="card-footer">
              <text class="total">共{{ order.items?.length || 0 }}件 合计: <text class="amount">¥{{ order.totalAmount }}</text></text>
              <view class="actions">
                <template v-if="order.status === 'PENDING_PAYMENT'">
                   <NutButton size="small" plain class="jd-clickable btn-secondary" @click.stop="handleCancel(order.id)">取消订单</NutButton>
                   <NutButton size="small" type="primary" color="#E72522" class="jd-clickable" @click.stop="handlePay(order)">立即付款</NutButton>
                </template>
                <template v-else>
                   <NutButton size="small" plain class="jd-clickable btn-secondary">查看详情</NutButton>
                </template>
              </view>
            </view>
          </view>
        </view>
        
        <!-- 加载状态展示 -->
        <view class="load-status">
            <view v-if="loading && !isRefreshing" class="loading-wrap">
                <view class="spinner" />
                <text>加载中...</text>
            </view>
            <view v-else-if="noMore" class="no-more">—— 已经到底啦 ——</view>
        </view>
      </view>

      <view v-else-if="!loading" class="page-empty page-empty--fill">
        <view class="empty-icon">📦</view>
        <text class="page-empty-title">暂无相关订单</text>
        <text class="page-empty-desc">赶紧去商城挑选心仪的商品吧</text>
        <NutButton type="primary" color="#E72522" class="go-home-btn" @click="backHome">去逛逛</NutButton>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import JDSearch from '@/components/JDSearch/index.vue';
import { Button as NutButton } from '@nutui/nutui';
import { getOrderList, cancelOrder } from '@/api/order';

const statusTabs = [
  { label: '全部', value: 'ALL' },
  { label: '待付款', value: 'PENDING_PAYMENT' },
  { label: '待发货', value: 'PENDING_SHIPMENT' },
  { label: '待收货', value: 'SHIPPED' },
  { label: '已完成', value: 'COMPLETED' },
];

const dateOptions = [
  { label: '今天', value: 'today' },
  { label: '近7天', value: '7days' },
  { label: '近30天', value: '30days' },
  { label: '全部', value: 'all' },
];

const activeStatus = ref('ALL');
const activeDate = ref('all');
const orders = ref<any[]>([]);
const loading = ref(false);
const isRefreshing = ref(false);
const noMore = ref(false);
const page = ref(1);

const getStatusText = (status: string) => {
    const map: any = {
        'PENDING_PAYMENT': '待付款',
        'PENDING_SHIPMENT': '待发货',
        'SHIPPED': '待收货',
        'COMPLETED': '已完成',
        'CANCELLED': '已取消'
    };
    return map[status] || status;
};

const loadOrders = async (refresh = false) => {
  if (loading.value) return;
  if (refresh) {
    page.value = 1;
    noMore.value = false;
  } else if (noMore.value) {
    return;
  }

  loading.value = true;
  try {
    const res = await getOrderList({
      page: page.value,
      pageSize: 10,
      status: activeStatus.value === 'ALL' ? undefined : activeStatus.value,
    });
    
    const items = res.items || [];
    if (refresh) {
      orders.value = items;
    } else {
      orders.value = [...orders.value, ...items];
    }
    
    if (items.length < 10) {
      noMore.value = true;
    } else {
      page.value++;
    }
  } catch (err) {
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
    isRefreshing.value = false;
  }
};

onMounted(() => {
  loadOrders(true);
});

const onStatusChange = (status: string) => {
  if (activeStatus.value === status) return;
  activeStatus.value = status;
  loadOrders(true);
};

const onDateChange = (date: string) => {
  if (activeDate.value === date) return;
  activeDate.value = date;
  loadOrders(true);
};

const onRefresh = () => {
  isRefreshing.value = true;
  loadOrders(true);
};

const loadMore = () => {
  if (!noMore.value && !loading.value) {
    loadOrders();
  }
};

const handlePay = (order: any) => {
    uni.navigateTo({ url: `/subPackages/order/checkout?orderId=${order.id}` });
};

const handleCancel = (id: string) => {
    uni.showModal({
        title: '确认取消',
        content: '确定要取消这个订单吗？',
        success: async (res) => {
            if (res.confirm) {
                await cancelOrder(id);
                loadOrders(true);
            }
        }
    });
};

const goDetail = (id: string) => {
  // 后续增加详情页
};

const backHome = () => {
    uni.switchTab({ url: '/pages/index/index' });
};

const handleSearch = () => {
  console.log('Search clicked');
};
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.order-list-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.search-section {
  background: #fff;
}

.filter-tabs {
  display: flex;
  background: #fff;
  height: 88rpx;
  border-bottom: 1rpx solid #eeeeee;
  
  .tab-item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    
    .tab-text {
      font-size: 28rpx;
      color: #000;
      font-weight: bold;
    }
    
    &--active {
      .tab-text {
        color: $jd-red;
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
        background: $jd-red;
        border-radius: 2rpx;
      }
    }
  }
}

.date-quick-group {
  display: flex;
  background: #fff;
  padding: 16rpx 24rpx;
  gap: 0;
  height: 88rpx;
  box-sizing: border-box;
  
  .date-btn {
    flex: 1;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #64748b;
    margin-left: -1px;
    
    &:first-child { border-top-left-radius: 8rpx; border-bottom-left-radius: 8rpx; margin-left: 0; }
    &:last-child { border-top-right-radius: 8rpx; border-bottom-right-radius: 8rpx; }
    
    .date-btn-text { font-size: 26rpx; color: #64748b; font-weight: bold; }
    
    &--active {
      background: rgba(100, 116, 139, 0.1);
      .date-btn-text { color: #000; font-weight: 900; }
    }
  }
}

.list-scroll {
  flex: 1;
  overflow: hidden;
}

.order-cards { padding: 20rpx; }

.mock-order-card {
  background: #fff;
  border-radius: $jd-radius-card;
  margin-bottom: 24rpx;
  padding: 24rpx;
  
  .card-header {
    display: flex; justify-content: space-between; align-items: center;
    padding-bottom: 20rpx; border-bottom: 1rpx solid #f8fafc;
    .order-no { font-size: 24rpx; color: #64748b; font-weight: bold; }
    .status-tag { font-size: 26rpx; color: $jd-red; font-weight: 900; 
        &--gray { color: #94a3b8; }
    }
  }
  
  .product-info {
    display: flex; padding: 24rpx 0; gap: 24rpx;
    .thumb { width: 140rpx; height: 140rpx; border-radius: 12rpx; flex-shrink: 0; background: #f5f5f5; }
    .details { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; }
    .name { font-size: 28rpx; color: #000; font-weight: 900; line-height: 1.4; }
    .sku { font-size: 22rpx; color: #64748b; margin-top: 10rpx; font-weight: bold; }
    .price-qty { text-align: right; display: flex; flex-direction: column; justify-content: center; }
    .price { font-size: 28rpx; color: #000; font-weight: 900; }
    .qty { font-size: 24rpx; color: #64748b; font-weight: bold; margin-top: 8rpx; }
  }
  
  .card-footer {
    display: flex; justify-content: space-between; align-items: center;
    padding-top: 24rpx; border-top: 1rpx solid #f8fafc;
    .total { font-size: 26rpx; color: #000; font-weight: bold; }
    .amount { font-size: 36rpx; font-weight: 900; color: #000; }
    .actions { display: flex; gap: 16rpx; 
        :deep(.nut-button) { height: 64rpx !important; border-radius: 32rpx !important; padding: 0 24rpx !important; font-size: 24rpx !important; }
        .btn-secondary { border: 2rpx solid #e2e8f0 !important; color: #000 !important; }
    }
  }
}

.load-status {
    padding: 32rpx 0;
    .loading-wrap {
        display: flex; align-items: center; justify-content: center; gap: 16rpx;
        font-size: 24rpx; color: #64748b; font-weight: bold;
        .spinner { width: 24rpx; height: 24rpx; border: 3rpx solid #cbd5e1; border-top-color: #64748b; border-radius: 50%; animation: spin 0.8s linear infinite; }
    }
    .no-more { text-align: center; font-size: 24rpx; color: #cbd5e1; font-weight: bold; }
}

@keyframes spin { to { transform: rotate(360deg); } }

.go-home-btn { margin-top: 40rpx; padding: 0 60rpx; }
</style>
