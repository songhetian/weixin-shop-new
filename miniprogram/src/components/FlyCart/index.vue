<template>
  <view class="fly-cart">
    <view 
      v-for="(ball, index) in balls" 
      :key="index"
      class="ball"
      :style="{ left: ball.x + 'px', top: ball.y + 'px', display: ball.show ? 'block' : 'none' }"
    >
      <view class="inner"></view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const balls = ref(Array.from({ length: 5 }, () => ({ x: 0, y: 0, show: false })));

const fly = (e: any) => {
  const ball = balls.value.find(b => !b.show);
  if (!ball) return;
  
  ball.x = e.clientX;
  ball.y = e.clientY;
  ball.show = true;
  
  // 简单的抛物线动画逻辑
  setTimeout(() => {
    ball.x = 350; // 购物车位置
    ball.y = 600;
    setTimeout(() => { ball.show = false; }, 500);
  }, 50);
};

defineExpose({ fly });
</script>

<style scoped>
.ball {
  position: fixed;
  width: 40rpx;
  height: 40rpx;
  background: red;
  border-radius: 50%;
  z-index: 9999;
  transition: all 0.5s cubic-bezier(0.49, -0.29, 0.75, 0.41);
}
</style>
