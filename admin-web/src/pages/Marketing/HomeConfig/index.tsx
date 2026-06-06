/**
 * 首页配置管理
 */
import React, { useRef } from 'react';
import { PageContainer, ProTable, ActionType, ProColumns } from '@ant-design/pro-components';
import { Button, message, Popconfirm, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { request } from 'umi';

export default function HomeConfigList() {
  const actionRef = useRef<ActionType>();

  const columns: ProColumns<any>[] = [
    {
      title: '标题',
      dataIndex: 'title',
    },
    {
      title: '类型',
      dataIndex: 'type',
      valueEnum: {
        banner: { text: '轮播图' },
        nav: { text: '导航图标' },
        recommend: { text: '推荐商品' },
      },
    },
    {
      title: '排序',
      dataIndex: 'sort',
      width: 100,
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
            title="确定删除此配置吗？"
            onConfirm={async () => {
              await request(`/api/admin/home-config/${record.id}`, { method: 'DELETE' });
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
        headerTitle="首页配置列表"
        actionRef={actionRef}
        rowKey="id"
        search={false}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => message.info('新建功能开发中...')}
          >
            <PlusOutlined /> 新建配置
          </Button>,
        ]}
        request={async () => {
          const res = await request('/api/admin/home-config', { method: 'GET' });
          return { data: res.data, success: true };
        }}
        columns={columns}
      />
    </PageContainer>
  );
}
