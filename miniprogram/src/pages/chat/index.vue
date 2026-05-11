<template>
  <view class="chat-container">
    <!-- 顶部关联卡片 (商品或订单) -->
    <view v-if="contextInfo" class="context-bar">
      <view class="context-card">
        <image :src="contextInfo.image" class="thumb" />
        <view class="info">
          <view class="title">{{ contextInfo.title }}</view>
          <view class="price">¥{{ contextInfo.price }}</view>
        </view>
        <nut-button type="primary" size="small" @click="sendContext">发送链接</nut-button>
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
          <image :src="msg.senderType === 'customer' ? userAvatar : adminAvatar" />
        </view>
        <view class="content-wrapper">
          <!-- 文字消息 -->
          <view v-if="msg.type === 'text'" class="text-content">{{ msg.content }}</view>
          
          <!-- 商品链接卡片 -->
          <view v-else-if="msg.type === 'product'" class="product-card" @click="navToProduct(msg.metadata.id)">
            <image :src="msg.metadata.image" class="p-thumb" />
            <view class="p-info">
              <view class="p-title">{{ msg.metadata.title }}</view>
              <view class="p-price">¥{{ msg.metadata.price }}</view>
            </view>
          </view>

          <!-- 订单卡片 -->
          <view v-else-if="msg.type === 'order'" class="order-card" @click="navToOrder(msg.metadata.id)">
            <view class="o-header">订单号: {{ msg.metadata.orderNo }}</view>
            <view class="o-body">
              <text>实付: ¥{{ msg.metadata.amount }}</text>
              <text class="o-status">{{ msg.metadata.status }}</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部输入栏 -->
    <view class="input-area">
      <nut-input
        v-model="inputValue"
        placeholder="请输入内容..."
        :border="false"
        @confirm="sendText"
      >
        <template #right>
          <nut-button type="primary" size="small" @click="sendText">发送</nut-button>
        </template>
      </nut-input>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { getOrCreateSession, getChatMessages, markAsRead } from '@/api/chat';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const sessionId = ref('');
const messages = ref<any[]>([]);
const inputValue = ref('');
const scrollTop = ref(0);
const contextInfo = ref<any>(null);
const pollingTimer = ref<any>(null);
const loading = ref(true);
const error = ref<string | null>(null);

const userAvatar = ref(userStore.userInfo?.avatar || 'https://via.placeholder.com/100');
const adminAvatar = ref('https://via.placeholder.com/100?text=Service');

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
  // 由于本仓库在当前构建环境里无法引入 socket.io-client，这里用轮询拉取最新消息。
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
    } catch {
      // 轮询失败不打断 UI
    }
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

// 下拉/上拉时的兜底加载策略：为了避免引入额外的分页状态，这里直接刷新历史。
const loadMore = async () => {
  await loadHistory();
};

const sendText = () => {
  if (!inputValue.value.trim()) return;

  // 后端目前发送消息走 socket.io，不引入 socket.io-client 时无法发送。
  uni.showToast({ title: '实时发送暂不可用，请稍后再试', icon: 'none' });
};

const sendContext = () => {
  if (!contextInfo.value) return;

  uni.showToast({ title: '实时发送暂不可用，请稍后再试', icon: 'none' });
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
  uni.navigateTo({ url: `/subPackages/order/detail?id=${id}` });
};
</script>

<style lang="scss" scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f5f5;
}

.context-bar {
  padding: 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;
  .context-card {
    display: flex;
    align-items: center;
    background-color: #f9f9f9;
    padding: 15rpx;
    border-radius: 10rpx;
    .thumb {
      width: 100rpx;
      height: 100rpx;
      margin-right: 20rpx;
    }
    .info {
      flex: 1;
      .title {
        font-size: 28rpx;
        color: #333;
        margin-bottom: 10rpx;
      }
      .price {
        color: #fa2c19;
        font-weight: bold;
      }
    }
  }
}

.message-list {
  flex: 1;
  padding: 20rpx;
  box-sizing: border-box;
}

.message-state {
  padding-top: 40rpx;
}

.message-item {
  display: flex;
  margin-bottom: 30rpx;
  &.customer {
    flex-direction: row-reverse;
    .text-content {
      background-color: #95ec69;
      margin-right: 20rpx;
      margin-left: 0;
    }
  }
  &.admin {
    .text-content {
      background-color: #fff;
      margin-left: 20rpx;
    }
  }
  .avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 10rpx;
    overflow: hidden;
    image {
      width: 100%;
      height: 100%;
    }
  }
  .text-content {
    max-width: 450rpx;
    padding: 20rpx;
    border-radius: 10rpx;
    font-size: 30rpx;
    word-break: break-all;
  }
}

.product-card, .order-card {
  width: 400rpx;
  background-color: #fff;
  padding: 20rpx;
  border-radius: 10rpx;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.05);
}

.input-area {
  padding: 20rpx;
  background-color: #fff;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
