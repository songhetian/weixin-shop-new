import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { getToken } from '@/utils/request';

export const useChatSocket = (
  onNewMessage: (msg: any) => void,
  onAdminNewMessage: () => void,
) => {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const token = getToken();
    const newSocket = io('/chat', {
      query: { token, role: 'admin' },
    });

    newSocket.on('connect', () => {
      console.log('Admin connected to chat');
    });

    newSocket.on('new_message', onNewMessage);
    newSocket.on('admin_new_message', onAdminNewMessage);

    setSocket(newSocket);
    return () => {
      newSocket.close();
    };
  }, []);

  return socket;
};
