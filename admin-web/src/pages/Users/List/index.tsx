/**
 * 用户列表管理
 */
import React, { useRef, useState } from 'react';
import { PageContainer, ProTable, ActionType, ProColumns } from '@ant-design/pro-components';
import { message, Space, Popconfirm } from 'antd';
import { request } from 'umi';
import LeixiSearch from '@/components/LeixiSearch';

export default function UserList() {
  const actionRef = useRef<ActionType>();
  const [searchParams, setSearchParams] = useState({});

  const columns: ProColumns<any>[] = [
    { title: '昵称', dataIndex: 'name' },
    { title: '手机号', dataIndex: 'phone' },
    { title: '是否内部员工', dataIndex: 'isInternal', valueEnum: { true: { text: '是', status: 'Success' }, false: { text: '否', status: 'Default' } } },
    { title: '注册时间', dataIndex: 'createdAt', valueType: 'dateTime', search: false },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Popconfirm
            title={`确定将该用户${record.isInternal ? '移出' : '加入'}内部员工白名单吗？`}
            onConfirm={async () => {
              await request(`/api/admin/customers/${record.id}/internal`, { 
                method: 'PATCH',
                data: { isInternal: !record.isInternal } 
              });
              message.success('更新成功');
              actionRef.current?.reload();
            }}
          >
            <a>{record.isInternal ? '移出白名单' : '加入白名单'}</a>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <LeixiSearch 
        onSearch={(values) => {
          setSearchParams(values);
          actionRef.current?.reload();
        }}
        onReset={() => {
          setSearchParams({});
          actionRef.current?.reload();
        }}
      />
      <ProTable<any>
        headerTitle="用户列表"
        actionRef={actionRef}
        rowKey="id"
        search={false}
        params={searchParams}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          const res = await request('/api/admin/customers', { 
            method: 'GET', 
            params: { page: current, pageSize, ...rest, ...searchParams } 
          });
          return { data: res.data.items, total: res.data.total, success: true };
        }}
        columns={columns}
      />
    </PageContainer>
  );
}
