<template>
  <view class="login-page">
    <view class="header">
      <view class="logo-circle">
        <text class="logo-text">LX</text>
      </view>
      <text class="title">雷犀系统登录</text>
      <text class="subtitle">品质生活，触手可及</text>
    </view>

    <view class="form-section">
      <NutButton 
        type="primary" 
        color="#07c160" 
        class="login-btn jd-clickable" 
        :loading="loading" 
        @click="handleLogin"
      >
        微信一键授权登录
      </NutButton>
      
      <view class="agreement">
        登录即代表您同意《用户协议》与《隐私政策》
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Button as NutButton } from '@nutui/nutui';
import { useUserStore } from '@/store/user';
import request from '@/utils/request';

const userStore = useUserStore();
const loading = ref(false);

const handleLogin = async () => {
  loading.value = true;
  try {
    // 1. 获取微信 Code
    const { code } = await uni.login({ provider: 'weixin' });
    
    // 2. 调用后端登录接口
    const res = await request.post('/store/auth/wechat-login', { code });
    
    // 3. 保存用户信息
    userStore.login(res.token, res.userInfo);
    console.log('登录后 Token:', uni.getStorageSync('token'));
    
    uni.showToast({ title: '登录成功' });
    
    // 4. 返回上一页或跳转首页
    setTimeout(() => {
        const pages = getCurrentPages();
        if (pages.length > 1) {
            uni.navigateBack();
        } else {
            uni.switchTab({ url: '/pages/index/index' });
        }
    }, 1000);
    
  } catch (err) {
    console.error('登录失败:', err);
    uni.showToast({ title: '登录失败，请稍后再试', icon: 'none' });
  } finally {
    loading.value = false;
  }
};
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.login-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  background: #ffffff;
  padding-top: 240rpx;
}

.header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 120rpx;
  
  .logo-circle {
    width: 160rpx;
    height: 160rpx;
    background: $jd-red;
    border-radius: 40rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 32rpx;
    .logo-text { color: #fff; font-size: 60rpx; font-weight: 900; }
  }
  
  .title { font-size: 44rpx; font-weight: 900; color: #000; margin-bottom: 16rpx; }
  .subtitle { font-size: 28rpx; color: $jd-text-secondary; font-weight: bold; }
}

.form-section {
  width: 100%;
  padding: 0 60rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.login-btn {
  width: 100%;
  height: 88rpx !important;
  border-radius: 44rpx !important;
  font-weight: 900 !important;
  font-size: 32rpx !important;
  box-shadow: 0 8rpx 20rpx rgba(231, 37, 34, 0.2);
}

.agreement {
    margin-top: 40rpx;
    font-size: 24rpx;
    color: #94a3b8;
    font-weight: bold;
}
</style>
