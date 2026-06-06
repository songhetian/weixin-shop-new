/**
 * 商品分类管理
 */
import React, { useRef } from 'react';
import { PageContainer, ProTable, ActionType, ProColumns } from '@ant-design/pro-components';
import { Button, message, Popconfirm, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { queryCategories, deleteCategory } from '@/services/product';
import { history } from 'umi';

export default function CategoryList() {
  const actionRef = useRef<ActionType>();

  const columns: ProColumns<any>[] = [
    {
      title: '分类名称',
      dataIndex: 'name',
    },
    {
      title: '排序',
      dataIndex: 'sort',
      width: 100,
    },
    {
      title: '是否可见',
      dataIndex: 'isVisible',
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
          <a onClick={() => history.push(`/products/categories/edit/${record.id}`)}>编辑</a>
          <Popconfirm
            title="确定删除此分类吗？"
            onConfirm={async () => {
              await deleteCategory(record.id);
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
        headerTitle="商品分类列表"
        actionRef={actionRef}
        rowKey="id"
        search={false}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => history.push('/products/categories/create')}
          >
            <PlusOutlined /> 新建分类
          </Button>,
        ]}
        request={async () => {
          const data = await queryCategories();
          return { data, success: true };
        }}
        columns={columns}
      />
    </PageContainer>
  );
}
