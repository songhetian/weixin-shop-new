import { useState } from 'react';
import { request } from 'umi';

export const useChatMessages = (sessionId: string | null) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = async (sid: string) => {
    setLoading(true);
    try {
      const res = await request(`/api/chat/messages/${sid}`);
      setMessages(res.reverse());
    } catch (e: any) {
      setError(e?.message || '消息加载失败');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = (msg: any) => {
    setMessages((prev) => [...prev, msg]);
  };

  const appendMessage = (msg: any) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  };

  return { messages, loading, error, fetchMessages, sendMessage, appendMessage };
};
