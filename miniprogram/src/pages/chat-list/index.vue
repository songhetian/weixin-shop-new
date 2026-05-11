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
      <text class="page-empty-title">暂无会话</text>
      <text class="page-empty-desc">联系客服或从商品页发起咨询</text>
    </view>

    <view v-else class="list">
      <nut-cell
        v-for="session in sessions"
        :key="session.id"
        class="chat-list-cell"
        :title="session.adminName || '客服'"
        :sub-title="session.lastMessage || ''"
        is-link
        @click="goToChat(session.id)"
      >
        <template #icon>
          <nut-badge :value="session.unreadCount">
            <image class="avatar" src="https://via.placeholder.com/40" />
          </nut-badge>
        </template>
      </nut-cell>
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
    sessions.value = res;
  } catch (e: any) {
    error.value = e?.message || '加载失败';
  } finally {
    loading.value = false;
  }
};

onMounted(load);

const goToChat = (id: string) => {
  uni.navigateTo({ url: `/pages/chat/index?sessionId=${id}` });
};
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #f5f5f5;
}
.list {
  padding: 12rpx 0;
}
.avatar {
  width: 40px;
  height: 40px;
  border-radius: 8px;
}

.chat-list-cell {
  :deep(.nut-cell__title) {
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  :deep(.nut-cell__subtitle) {
    margin-top: 6rpx;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.45;
    color: #999;
    font-size: 26rpx;
  }
}
</style>
