/**
 * 用户白名单管理
 */
import React, { useRef } from 'react';
import { PageContainer, ProTable, ActionType, ProColumns } from '@ant-design/pro-components';
import { message, Space, Popconfirm } from 'antd';
import { request } from 'umi';

export default function Whitelist() {
  const actionRef = useRef<ActionType>();

  const columns: ProColumns<any>[] = [
    { title: '昵称', dataIndex: 'name' },
    { title: '手机号', dataIndex: 'phone' },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Popconfirm
            title="确定将该用户移出白名单吗？"
            onConfirm={async () => {
              await request(`/api/admin/customers/${record.id}/internal`, { 
                method: 'PATCH',
                data: { isInternal: false } 
              });
              message.success('已移出');
              actionRef.current?.reload();
            }}
          >
            <a className="leixi-link-danger">移出白名单</a>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<any>
        headerTitle="白名单用户列表"
        actionRef={actionRef}
        rowKey="id"
        params={{ isInternal: true }}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          const res = await request('/api/admin/customers', { 
            method: 'GET', 
            params: { page: current, pageSize, ...rest, isInternal: true } 
          });
          return { data: res.data.items, total: res.data.total, success: true };
        }}
        columns={columns}
      />
    </PageContainer>
  );
}
