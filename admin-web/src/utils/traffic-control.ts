/**
 * 防抖函数：在事件被触发 n 秒后再执行回调，如果在这 n 秒内又被触发，则重新计时。
 */
export function debounce(fn: Function, delay: number = 300) {
  let timer: any = null;
  return function (...args: any[]) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

/**
 * 节流函数：在规定时间内只执行一次函数。
 */
export function throttle(fn: Function, delay: number = 1000) {
  let lastTime = 0;
  return function (...args: any[]) {
    const now = Date.now();
    if (now - lastTime >= delay) {
      fn.apply(this, args);
      lastTime = now;
    }
  };
}
