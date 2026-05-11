import { useState, useEffect, useRef } from 'react';
import { request } from 'umi';

export const useChatSessions = () => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const res = await request('/api/chat/admin/sessions');
      setSessions(res);
    } catch (e: any) {
      setError(e?.message || '会话加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  return { sessions, loading, error, refreshSessions: fetchSessions, setSessions };
};
