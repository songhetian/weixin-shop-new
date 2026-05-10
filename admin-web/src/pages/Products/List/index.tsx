import { PageContainer, ProTable, ActionType, ProColumns } from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tag, Space } from 'antd';
import { queryProducts, deleteProduct } from '@/services/product';
import { PlusOutlined } from '@ant-design/icons';
import { history } from 'umi';

export default function ProductList() {
  const actionRef = React.useRef<ActionType>();

  const columns: ProColumns<any>[] = [
    {
      title: '商品名称',
      dataIndex: 'name',
    },
    {
      title: '价格',
      dataIndex: 'price',
      valueType: 'money',
      search: false,
    },
    {
      title: '库存',
      dataIndex: 'stock',
      search: false,
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueEnum: {
        active: { text: '上架', status: 'Success' },
        inactive: { text: '下架', status: 'Default' },
        draft: { text: '草稿', status: 'Warning' },
      },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <a onClick={() => history.push(`/products/edit/${record.id}`)}>编辑</a>
          <Popconfirm
            title="确认删除该商品吗？"
            onConfirm={async () => {
              await deleteProduct(record.id);
              message.success('删除成功');
              actionRef.current?.reload();
            }}
          >
            <a style={{ color: 'red' }}>删除</a>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<any>
        headerTitle="商品列表"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => history.push('/products/create')}
          >
            <PlusOutlined /> 新建商品
          </Button>,
        ]}
        request={async (params) => {
          const data = await queryProducts({ ...params });
          return { data: data.items, total: data.total };
        }}
        columns={columns}
      />
    </PageContainer>
  );
}

import React from 'react';
