<template>
  <view class="container">
    <view v-if="loading" class="page-empty page-empty--fill">
      <text class="page-empty-title">加载中</text>
      <text class="page-empty-desc">正在获取会话列表…</text>
    </view>
    <view v-else-if="error" class="page-empty page-empty--fill">
      <text class="page-empty-title">加载失败</text>
      <text class="page-empty-desc">{{ error }}</text>
      <nut-button type="primary" class="jd-clickable" size="small" @click="load">重试</nut-button>
    </view>
    <view v-else-if="sessions.length === 0" class="page-empty page-empty--fill">
      <view class="empty-icon">💬</view>
      <text class="page-empty-title">暂无会话</text>
      <text class="page-empty-desc">联系客服或从商品页发起咨询</text>
    </view>

    <view v-else class="list">
      <view
        v-for="session in sessions"
        :key="session.id"
        class="chat-cell jd-clickable"
        @click="goToChat(session.id)"
      >
        <view class="avatar-wrap">
          <image class="avatar" :src="session.avatar || '/static/service-avatar.png'" mode="aspectFill" />
          <view v-if="session.unreadCount > 0" class="badge">{{ session.unreadCount > 99 ? '99+' : session.unreadCount }}</view>
        </view>
        <view class="content">
          <view class="row">
            <text class="name">{{ session.adminName || '在线客服' }}</text>
            <text class="time">{{ formatTime(session.updatedAt) }}</text>
          </view>
          <text class="last-msg text-ellipsis-1">{{ session.lastMessage || '暂无新消息' }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getChatList } from '@/api/chat-list';
import { Button as NutButton } from '@nutui/nutui';

const sessions = ref<any[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

const load = async () => {
  loading.value = true;
  error.value = null;
  try {
    const res = await getChatList();
    sessions.value = res || [];
  } catch (e: any) {
    error.value = e?.message || '加载失败';
  } finally {
    loading.value = false;
  }
};

const formatTime = (time: string) => {
    if (!time) return '';
    const date = new Date(time);
    const now = new Date();
    if (date.toDateString() === now.toDateString()) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: '2-digit', day: '2-digit' });
};

onMounted(load);

const goToChat = (id: string) => {
  uni.navigateTo({ url: `/pages/chat/index?sessionId=${id}` });
};
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.container {
  min-height: 100vh;
  background: #f5f5f5;
}

.empty-icon { font-size: 100rpx; margin-bottom: 24rpx; }

.list {
  padding: 12rpx 0;
}

.chat-cell {
    display: flex;
    padding: 24rpx 32rpx;
    background: #fff;
    border-bottom: 1rpx solid #f1f5f9;
    align-items: center;
    gap: 24rpx;
    
    &:last-child { border-bottom: none; }
}

.avatar-wrap {
    position: relative;
    .avatar { width: 100rpx; height: 100rpx; border-radius: 12rpx; background: #f5f5f5; }
    .badge {
        position: absolute; top: -10rpx; right: -10rpx;
        background: $jd-red; color: #fff;
        font-size: 20rpx; font-weight: 900;
        min-width: 32rpx; height: 32rpx;
        border-radius: 16rpx;
        display: flex; align-items: center; justify-content: center;
        padding: 0 6rpx;
        border: 2rpx solid #fff;
    }
}

.content {
    flex: 1; min-width: 0;
    .row {
        display: flex; justify-content: space-between; align-items: center; margin-bottom: 10rpx;
        .name { font-size: 30rpx; color: #000; font-weight: 900; }
        .time { font-size: 22rpx; color: #94a3b8; font-weight: bold; }
    }
    .last-msg { font-size: 26rpx; color: #64748b; font-weight: bold; }
}
</style>
