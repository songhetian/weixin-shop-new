/**
 * 运费模板管理
 */
import React, { useRef } from 'react';
import { PageContainer, ProTable, ActionType, ProColumns } from '@ant-design/pro-components';
import { Button, message, Popconfirm, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { request } from 'umi';

export default function ShippingTemplateList() {
  const actionRef = useRef<ActionType>();

  const columns: ProColumns<any>[] = [
    {
      title: '模板名称',
      dataIndex: 'name',
    },
    {
      title: '计费方式',
      dataIndex: 'type',
      valueEnum: {
        weight: { text: '按重量' },
        quantity: { text: '按件数' },
        fixed: { text: '固定运费' },
      },
    },
    {
      title: '满额包邮',
      dataIndex: 'freeShippingThreshold',
      valueType: 'money',
      search: false,
    },
    {
      title: '是否启用',
      dataIndex: 'isActive',
      valueEnum: {
        true: { text: '是', status: 'Success' },
        false: { text: '否', status: 'Default' },
      },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <a onClick={() => message.info('编辑功能开发中...')}>编辑</a>
          <Popconfirm
            title="确定删除此运费模板吗？"
            onConfirm={async () => {
              await request(`/api/admin/logistics/shipping-templates/${record.id}`, { method: 'DELETE' });
              message.success('删除成功');
              actionRef.current?.reload();
            }}
          >
            <a className="leixi-link-danger">删除</a>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<any>
        headerTitle="运费模板列表"
        actionRef={actionRef}
        rowKey="id"
        search={false}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => message.info('新建功能开发中...')}
          >
            <PlusOutlined /> 新建运费模板
          </Button>,
        ]}
        request={async () => {
          const res = await request('/api/admin/logistics/shipping-templates', { method: 'GET' });
          return { data: res.data, success: true };
        }}
        columns={columns}
      />
    </PageContainer>
  );
}
