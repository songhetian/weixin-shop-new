import React, { useState, useRef } from 'react';
import { PageContainer } from '@ant-design/pro-components';
import { Card, Input, Button, List, Avatar, Badge, Tag, Typography, Divider } from 'antd';
import { SendOutlined, UserOutlined, ShoppingOutlined, FileTextOutlined } from '@ant-design/icons';
import { request } from 'umi';
import styles from './index.less';

import { useChatSessions } from '@/hooks/chat/useChatSessions';
import { useChatMessages } from '@/hooks/chat/useChatMessages';
import { useChatSocket } from '@/hooks/chat/useChatSocket';

const { Text } = Typography;

const AdminChat: React.FC = () => {
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { sessions, refreshSessions } = useChatSessions();
  const { messages, fetchMessages, appendMessage } = useChatMessages(currentSession?.id);

  const socket = useChatSocket(
    (msg) => {
      if (currentSession?.id === msg.sessionId) {
        appendMessage(msg);
        scrollToBottom();
      }
      refreshSessions();
    },
    refreshSessions,
  );

  const handleSelectSession = (session: any) => {
    setCurrentSession(session);
    fetchMessages(session.id);
    socket?.emit('join_session', { sessionId: session.id });
    request(`/api/chat/read/${session.id}`, { method: 'POST' });
  };

  const handleSendMessage = () => {
    if (!inputValue.trim() || !currentSession || !socket) return;

    socket.emit('send_message', {
      sessionId: currentSession.id,
      senderType: 'admin',
      senderId: 'admin_id_here',
      type: 'text',
      content: inputValue,
    });
    setInputValue('');
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <PageContainer title="在线客服">
      <div className={styles.chatContainer}>
        <div className={styles.sidebar}>
          <div className={styles.sidebarHeader}>会话列表</div>
          <List
            className={styles.sessionList}
            dataSource={sessions}
            renderItem={(item) => (
              <List.Item
                onClick={() => handleSelectSession(item)}
                className={`${styles.sessionItem} ${currentSession?.id === item.id ? styles.active : ''}`}
              >
                <List.Item.Meta
                  avatar={
                    <Badge count={item.unreadCount}>
                      <Avatar src={item.customer?.avatar} icon={<UserOutlined />} />
                    </Badge>
                  }
                  title={item.customer?.name || '匿名用户'}
                  description={<div className={styles.lastMessage}>{item.lastMessage}</div>}
                />
              </List.Item>
            )}
          />
        </div>

        <div className={styles.chatMain}>
          {currentSession ? (
            <>
              <div className={styles.chatHeader}>
                正在与 {currentSession.customer?.name} 沟通中
              </div>
              <div className={styles.messageArea}>
                {messages.map((msg) => (
                  <div key={msg.id} className={`${styles.messageRow} ${msg.senderType === 'admin' ? styles.admin : styles.customer}`}>
                    <Avatar 
                      className={styles.messageAvatar}
                      src={msg.senderType === 'admin' ? undefined : currentSession.customer?.avatar} 
                      icon={msg.senderType === 'admin' ? <UserOutlined /> : undefined}
                    />
                    <div style={{ maxWidth: '60%' }}>
                      {msg.type === 'text' && <div className={styles.messageContent}>{msg.content}</div>}
                      {msg.type === 'product' && (
                        <Card size="small" className={styles.bizCard}>
                          <div className={styles.cardBody}>
                            <img src={msg.metadata.image} className={styles.thumb} />
                            <div>
                              <div className={styles.title}>{msg.metadata.title}</div>
                              <div className={styles.price}>¥{msg.metadata.price}</div>
                            </div>
                          </div>
                          <Divider style={{ margin: '8px 0' }} />
                          <Button type="link" size="small" icon={<ShoppingOutlined />}>查看详情</Button>
                        </Card>
                      )}
                      {msg.type === 'order' && (
                        <Card size="small" className={styles.bizCard}>
                          <div className={styles.title}><FileTextOutlined /> 订单: {msg.metadata.orderNo}</div>
                          <div style={{ margin: '8px 0' }}>实付: <Text type="danger">¥{msg.metadata.amount}</Text></div>
                          <Tag color="blue">{msg.metadata.status}</Tag>
                          <Divider style={{ margin: '8px 0' }} />
                          <Button type="link" size="small">查询详情</Button>
                        </Card>
                      )}
                      <div className={styles.time}>
                        {new Date(msg.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className={styles.inputArea}>
                <Input.TextArea
                  className={styles.textArea}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="请输入消息内容..."
                  autoSize={{ minRows: 3, maxRows: 6 }}
                />
                <div className={styles.btnWrapper}>
                  <Button type="primary" icon={<SendOutlined />} onClick={handleSendMessage}>发送</Button>
                </div>
              </div>
            </>
          ) : (
            <div className={styles.emptyState}>请在左侧选择一个会话开始聊天</div>
          )}
        </div>
      </div>
    </PageContainer>
  );
};

export default AdminChat;
