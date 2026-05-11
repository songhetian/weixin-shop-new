import request from '../utils/request';

/** 获取会话列表 */
export function getChatList() {
  return request({
    url: '/chat/list',
    method: 'GET',
  });
}
