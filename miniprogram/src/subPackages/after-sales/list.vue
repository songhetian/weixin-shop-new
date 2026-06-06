<template>
  <view class="after-sales-page">
    <view v-if="list.length === 0" class="page-empty page-empty--fill">
      <view class="empty-icon">🛠️</view>
      <text class="page-empty-title">暂无售后记录</text>
      <text class="page-empty-desc">若您的订单遇到问题，可以申请售后服务</text>
      <NutButton type="primary" color="#E72522" class="apply-btn jd-clickable" @click="apply">
        去申请售后
      </NutButton>
    </view>

    <template v-else>
      <view class="list-wrap">
        <view v-for="item in list" :key="item.id" class="item-card jd-card" @click="goDetail(item.id)">
          <view class="card-header">
            <text class="after-sale-no">服务单号: {{ item.afterSaleNo }}</text>
            <text class="status-tag">{{ getStatusText(item.status) }}</text>
          </view>
          <view class="card-body">
             <view v-for="p in item.products" :key="p.id" class="product-mini">
                <image :src="p.thumbnail" mode="aspectFill" class="thumb" />
                <view class="info">
                    <text class="name text-ellipsis-1">{{ p.name }}</text>
                    <text class="type">申请类型: {{ item.type === 'REFUND' ? '退款' : '退货退款' }}</text>
                </view>
             </view>
          </view>
          <view class="card-footer">
            <NutButton size="small" plain class="jd-clickable btn-detail">查看详情</NutButton>
          </view>
        </view>
      </view>
      
      <view class="bottom-action">
        <NutButton type="primary" color="#E72522" class="apply-btn jd-clickable" @click="apply">
          申请新售后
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
  try {
    const res = await getAfterSalesList();
    list.value = res || [];
  } catch {
    list.value = [];
  }
});

const getStatusText = (status: string) => {
    const map: any = {
        'PENDING': '待审核',
        'APPROVED': '审核通过',
        'REJECTED': '已拒绝',
        'PROCESSING': '处理中',
        'COMPLETED': '已完成'
    };
    return map[status] || status;
};

const apply = () => uni.navigateTo({ url: '/subPackages/order/list' }); // 引导去订单列表选择订单
const goDetail = (id: string) => uni.navigateTo({ url: `/subPackages/after-sales/detail?id=${id}` });
</script>

<style lang="scss" scoped>
/* 强制刷新样式缓存 */
@import '@/styles/variables.scss';

.after-sales-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 24rpx;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.empty-icon {
    font-size: 100rpx;
    margin-bottom: 24rpx;
}

.list-wrap {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
}

.item-card {
  background: #fff;
  border-radius: $jd-radius-card;
  padding: 24rpx;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 20rpx;
    border-bottom: 1rpx solid #f5f5f5;
    
    .after-sale-no { font-size: 24rpx; color: #64748b; font-weight: bold; }
    .status-tag { font-size: 26rpx; color: $jd-red; font-weight: 900; }
}

.card-body {
    padding: 24rpx 0;
}

.product-mini {
    display: flex;
    gap: 16rpx;
    align-items: center;
    .thumb { width: 100rpx; height: 100rpx; border-radius: 8rpx; background: #f5f5f5; }
    .info { flex: 1; min-width: 0; }
    .name { font-size: 28rpx; color: #000; font-weight: bold; }
    .type { font-size: 22rpx; color: #64748b; margin-top: 4rpx; font-weight: bold; }
}

.card-footer {
    display: flex;
    justify-content: flex-end;
    padding-top: 20rpx;
    border-top: 1rpx solid #f5f5f5;
    
    .btn-detail {
        font-weight: bold !important;
        border-radius: 30rpx !important;
        border: 2rpx solid #e2e8f0 !important;
        color: #000 !important;
    }
}

.bottom-action {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #fff;
    padding: 20rpx 40rpx;
    padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
    box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.apply-btn {
  width: 100%;
  font-weight: 900 !important;
  border-radius: 44rpx !important;
  height: 88rpx !important;
  border: none !important;
}
</style>
