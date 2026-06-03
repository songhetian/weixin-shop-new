import React, { useState, useEffect } from 'react';
import { PageContainer, ProForm, ProFormTextArea, ProFormText } from '@ant-design/pro-components';
import { Card, message } from 'antd';
import { request } from 'umi';
import { useAccessGuard } from '@/hooks/useAccessGuard';

const ChatConfig: React.FC = () => {
  const { isAdmin } = useAccessGuard();
  const [form] = ProForm.useForm();

  if (!isAdmin) return null;

  useEffect(() => {
    request('/api/chat/config').then((res) => {
      const configMap = res.reduce((acc: any, item: any) => ({ ...acc, [item.key]: item.value }), {});
      form.setFieldsValue(configMap);
    });
  }, []);

  const handleFinish = async (values: any) => {
    for (const key in values) {
      await request('/api/chat/config', {
        method: 'POST',
        data: { key, value: values[key] },
      });
    }
    message.success('配置已更新');
  };

  return (
    <PageContainer title="自动回复配置">
      <Card>
        <ProForm form={form} onFinish={handleFinish}>
          <ProFormText name="welcome_message" label="欢迎语" placeholder="请输入客服欢迎语" />
          <ProFormTextArea name="auto_reply_rules" label="自动回复规则" placeholder="JSON 格式配置关键词回复" />
        </ProForm>
      </Card>
    </PageContainer>
  );
};

export default ChatConfig;
