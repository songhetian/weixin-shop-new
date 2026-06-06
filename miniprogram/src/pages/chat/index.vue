<template>
  <view class="chat-container">
    <!-- 顶部关联卡片 (商品或订单) -->
    <view v-if="contextInfo" class="context-bar">
      <view class="context-card jd-card">
        <image :src="contextInfo.image" class="thumb" mode="aspectFill" />
        <view class="info">
          <view class="title text-ellipsis-1">{{ contextInfo.title }}</view>
          <view class="price-row">
             <text class="price">¥{{ contextInfo.price }}</text>
             <nut-button type="primary" size="small" class="jd-clickable" @click="sendContext">发送链接</nut-button>
          </view>
        </view>
        <view class="close-btn" @click="contextInfo = null">×</view>
      </view>
    </view>

    <scroll-view
      class="message-list"
      scroll-y
      :scroll-top="scrollTop"
      @scrolltoupper="loadMore"
    >
      <view v-if="loading" class="page-empty page-empty--fill message-state">
        <text class="page-empty-title">加载中</text>
        <text class="page-empty-desc">正在同步消息…</text>
      </view>
      <view v-else-if="error" class="page-empty page-empty--fill message-state">
        <text class="page-empty-title">加载失败</text>
        <text class="page-empty-desc">{{ error }}</text>
        <nut-button type="primary" size="small" class="jd-clickable" @click="loadHistory">重试</nut-button>
      </view>
      <view v-else-if="messages.length === 0" class="page-empty page-empty--fill message-state">
        <text class="page-empty-title">暂无消息</text>
        <text class="page-empty-desc">输入内容后发送，即可开始对话</text>
      </view>

      <view v-for="msg in messages" :key="msg.id" :class="['message-item', msg.senderType]">
        <view class="avatar">
          <image :src="msg.senderType === 'customer' ? userAvatar : adminAvatar" mode="aspectFill" />
        </view>
        <view class="content-wrapper">
          <!-- 文字消息 -->
          <view v-if="msg.type === 'text'" class="text-content">{{ msg.content }}</view>
          
          <!-- 商品链接卡片 -->
          <view v-else-if="msg.type === 'product'" class="product-msg-card jd-card" @click="navToProduct(msg.metadata.id)">
            <image :src="msg.metadata.image" class="p-thumb" mode="aspectFill" />
            <view class="p-info">
              <view class="p-title text-ellipsis-2">{{ msg.metadata.title }}</view>
              <view class="p-price">¥{{ msg.metadata.price }}</view>
            </view>
          </view>

          <!-- 订单卡片 -->
          <view v-else-if="msg.type === 'order'" class="order-msg-card jd-card" @click="navToOrder(msg.metadata.id)">
            <view class="o-header">订单号: {{ msg.metadata.orderNo }}</view>
            <view class="o-body">
              <view class="o-info">
                  <text class="o-amount">实付: ¥{{ msg.metadata.amount }}</text>
                  <text class="o-status">{{ msg.metadata.status }}</text>
              </view>
              <text class="o-link">点击查看订单详情 ></text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部输入栏 -->
    <view class="input-area">
      <view class="input-wrap">
          <input
            v-model="inputValue"
            class="chat-input"
            placeholder="请输入您想咨询的内容..."
            placeholder-style="color: #94a3b8"
            @confirm="sendText"
          />
          <view class="send-btn jd-clickable" @click="sendText">发送</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { getOrCreateSession, getChatMessages, markAsRead } from '@/api/chat';
import { useUserStore } from '@/store/user';
import { Button as NutButton } from '@nutui/nutui';

const userStore = useUserStore();
const sessionId = ref('');
const messages = ref<any[]>([]);
const inputValue = ref('');
const scrollTop = ref(0);
const contextInfo = ref<any>(null);
const pollingTimer = ref<any>(null);
const loading = ref(true);
const error = ref<string | null>(null);

const userAvatar = ref(userStore.userInfo?.avatar || '/static/default-avatar.png');
const adminAvatar = ref('/static/service-avatar.png');

onLoad((query: any) => {
  if (query.productId) {
    contextInfo.value = {
      type: 'product',
      id: query.productId,
      title: query.title,
      price: query.price,
      image: query.image,
    };
  } else if (query.orderId) {
    contextInfo.value = {
      type: 'order',
      id: query.orderId,
      orderNo: query.orderNo,
      amount: query.amount,
      status: query.status,
    };
  }
});

onMounted(async () => {
  loading.value = true;
  error.value = null;
  try {
    const session = await getOrCreateSession();
    sessionId.value = session.id;
    await loadHistory();
    markAsRead(sessionId.value);
    startPolling();
  } catch (e: any) {
    error.value = e?.message || '加载失败';
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  if (pollingTimer.value) {
    clearInterval(pollingTimer.value);
    pollingTimer.value = null;
  }
});

const startPolling = () => {
  pollingTimer.value = setInterval(async () => {
    if (!sessionId.value) return;
    try {
      const res = await getChatMessages(sessionId.value, { skip: 0, take: 50 });
      const next = res.reverse();
      const lastId = messages.value[messages.value.length - 1]?.id;
      const nextLastId = next[next.length - 1]?.id;
      if (nextLastId && nextLastId !== lastId) {
        messages.value = next;
        scrollToBottom();
      }
    } catch { }
  }, 3000);
};

const loadHistory = async () => {
  loading.value = true;
  error.value = null;
  try {
    const res = await getChatMessages(sessionId.value, { skip: 0, take: 50 });
    messages.value = res.reverse();
    scrollToBottom();
  } catch (e: any) {
    error.value = e?.message || '消息加载失败';
  } finally {
    loading.value = false;
  }
};

const loadMore = async () => {
  await loadHistory();
};

const sendText = () => {
  if (!inputValue.value.trim()) return;
  uni.showToast({ title: '当前环境暂不支持发送消息', icon: 'none' });
};

const sendContext = () => {
  if (!contextInfo.value) return;
  uni.showToast({ title: '当前环境暂不支持发送消息', icon: 'none' });
  contextInfo.value = null;
};

const scrollToBottom = () => {
  setTimeout(() => {
    scrollTop.value = messages.value.length * 1000;
  }, 100);
};

const navToProduct = (id: string) => {
  uni.navigateTo({ url: `/pages/product/detail?id=${id}` });
};

const navToOrder = (id: string) => {
  uni.navigateTo({ url: `/subPackages/order/list` });
};
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.chat-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f5f5;
}

.context-bar {
  padding: 16rpx 24rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;
  .context-card {
    display: flex;
    align-items: center;
    background-color: #f8fafc;
    padding: 16rpx;
    border-radius: 12rpx;
    position: relative;
    .thumb { width: 100rpx; height: 100rpx; border-radius: 8rpx; margin-right: 20rpx; background: #fff; }
    .info { 
        flex: 1; min-width: 0; 
        .title { font-size: 26rpx; color: #000; font-weight: bold; margin-bottom: 12rpx; }
        .price-row { 
            display: flex; justify-content: space-between; align-items: center;
            .price { color: $jd-red; font-size: 30rpx; font-weight: 900; }
        }
    }
    .close-btn { 
        position: absolute; top: 0; right: 0; padding: 10rpx 16rpx; 
        font-size: 32rpx; color: #94a3b8; font-weight: bold; 
    }
  }
}

.message-list {
  flex: 1;
  padding: 24rpx;
  box-sizing: border-box;
}

.message-item {
  display: flex;
  margin-bottom: 40rpx;
  
  &.customer {
    flex-direction: row-reverse;
    .text-content {
      background-color: #E72522;
      color: #fff;
      margin-right: 20rpx;
      border-top-right-radius: 4rpx;
    }
    .content-wrapper { display: flex; flex-direction: column; align-items: flex-end; }
  }
  
  &.admin {
    .text-content {
      background-color: #fff;
      color: #000;
      margin-left: 20rpx;
      border-top-left-radius: 4rpx;
    }
    .content-wrapper { display: flex; flex-direction: column; align-items: flex-start; }
  }
  
  .avatar {
    width: 88rpx;
    height: 88rpx;
    border-radius: 12rpx;
    overflow: hidden;
    flex-shrink: 0;
    image { width: 100%; height: 100%; }
  }
  
  .text-content {
    max-width: 460rpx;
    padding: 20rpx 24rpx;
    border-radius: 12rpx;
    font-size: 30rpx;
    word-break: break-all;
    font-weight: 500;
    line-height: 1.5;
    box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.02);
  }
}

.product-msg-card, .order-msg-card {
  width: 440rpx;
  background-color: #fff;
  padding: 20rpx;
  border-radius: 12rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.05);
  margin: 0 20rpx;
}

.p-thumb { width: 100%; height: 400rpx; border-radius: 8rpx; background: #f5f5f5; }
.p-info {
    margin-top: 16rpx;
    .p-title { font-size: 28rpx; color: #000; font-weight: bold; line-height: 1.4; }
    .p-price { font-size: 32rpx; color: $jd-red; font-weight: 900; margin-top: 10rpx; }
}

.o-header { font-size: 24rpx; color: #64748b; font-weight: bold; border-bottom: 1rpx solid #f1f5f9; padding-bottom: 12rpx; margin-bottom: 12rpx; }
.o-info {
    display: flex; justify-content: space-between; align-items: center; margin-bottom: 16rpx;
    .o-amount { font-size: 28rpx; font-weight: 900; color: #000; }
    .o-status { font-size: 24rpx; color: $jd-red; font-weight: bold; }
}
.o-link { font-size: 22rpx; color: #3b82f6; font-weight: bold; }

.input-area {
  background-color: #fff;
  padding: 20rpx 24rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.02);
  
  .input-wrap {
      display: flex;
      align-items: center;
      background: #f1f5f9;
      border-radius: 40rpx;
      padding: 0 24rpx;
      height: 80rpx;
      
      .chat-input {
          flex: 1;
          height: 100%;
          font-size: 28rpx;
          color: #000;
          font-weight: 500;
      }
      
      .send-btn {
          margin-left: 20rpx;
          color: $jd-red;
          font-size: 28rpx;
          font-weight: 900;
          padding: 10rpx 20rpx;
      }
  }
}
</style>
