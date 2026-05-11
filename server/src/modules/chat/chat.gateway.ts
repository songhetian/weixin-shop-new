import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { UseGuards } from '@nestjs/common';
import { WsJwtAuthGuard } from '../auth/guards/ws-jwt.guard';

@WebSocketGateway({
  namespace: 'chat',
  cors: { origin: '*' },
})
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  constructor(private readonly chatService: ChatService) {}

  /**
   * 用户发送消息
   */
  @SubscribeMessage('send_message')
  async handleMessage(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    const { sessionId, content, type, metadata, senderType, senderId } = data;

    const message = await this.chatService.sendMessage({
      sessionId,
      senderType,
      senderId,
      type,
      content,
      metadata,
    });

    // 广播到会话房间
    this.server.to(`session:${sessionId}`).emit('new_message', message);
    
    // 如果是用户发送，通知所有在线管理员有新消息
    if (senderType === 'customer') {
      this.server.to('admin-room').emit('admin_new_message', {
        sessionId,
        message,
      });
    }

    return message;
  }

  /**
   * 加入会话房间
   */
  @SubscribeMessage('join_session')
  handleJoinSession(
    @MessageBody() data: { sessionId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(`session:${data.sessionId}`);
    return { status: 'ok' };
  }

  /**
   * 离开会话房间
   */
  @SubscribeMessage('leave_session')
  handleLeaveSession(
    @MessageBody() data: { sessionId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.leave(`session:${data.sessionId}`);
    return { status: 'ok' };
  }
}
