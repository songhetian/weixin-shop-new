import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(EventsGateway.name);

  handleDisconnect(client: Socket) {
    this.logger.log(`Socket disconnected: ${client.id}`);
  }

  handleConnection(client: Socket) {
    const { userId, role } = client.handshake.query;
    
    if (userId) {
      client.join(`user:${userId}`);
      this.logger.log(`📱 用户已连接 WebSocket: ${userId} (SocketID: ${client.id})`);
      
      // 如果是管理员，额外加入管理员房间
      if (role === 'admin') {
        client.join('admin-room');
        this.logger.log(`🛠 管理员已加入通知频道: ${userId}`);
      }
    }
  }

  /**
   * 向所有管理员推送消息
   */
  notifyAdmins(event: string, data: any) {
    this.server.to('admin-room').emit(event, data);
    this.logger.log(`📢 已向管理员频道推送消息 [${event}]`);
  }

  /**
   * 向指定用户发送消息
   */
  sendToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
    this.logger.log(`📤 已向用户 ${userId} 推送消息 [${event}]: ${JSON.stringify(data)}`);
  }
}
