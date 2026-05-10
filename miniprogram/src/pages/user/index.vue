<template>
  <view class="user-page">
    <view class="header">
      <image :src="userInfo.avatar" class="avatar" />
      <text>{{ userInfo.nickname }}</text>
    </view>
    <uni-list>
      <uni-list-item title="地址管理" link to="/pages/user/address" />
      <uni-list-item title="我的优惠券" link to="/pages/user/coupons" />
      <uni-list-item title="售后记录" link to="/pages/after-sales/list" />
    </uni-list>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const userInfo = ref({ nickname: '微信用户', avatar: '' });
</script>
