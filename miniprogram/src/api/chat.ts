import request from '../utils/request';

/** 获取或创建会话 */
export function getOrCreateSession() {
  return request({
    url: '/chat/session',
    method: 'POST',
  });
}

/** 获取历史消息 */
export function getChatMessages(sessionId: string, params: { skip?: number; take?: number }) {
  return request({
    url: `/chat/messages/${sessionId}`,
    method: 'GET',
    data: params,
  });
}

/** 标记已读 */
export function markAsRead(sessionId: string) {
  return request({
    url: `/chat/read/${sessionId}`,
    method: 'POST',
  });
}
