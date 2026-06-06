import { PageContainer, ProTable, ActionType, ProColumns } from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tag, Space, Modal } from 'antd';
import { queryProducts, deleteProduct } from '@/services/product';
import { auditInventory } from '@/services/inventory';
import { PlusOutlined, AuditOutlined } from '@ant-design/icons';
import { history } from 'umi';
import React, { useState } from 'react';
import { useAccess } from '@/hooks/useAccess';
import LeixiSearch from '@/components/LeixiSearch';

export default function ProductList() {
  const actionRef = React.useRef<ActionType>();
  const { canAudit } = useAccess();
  const [searchParams, setSearchParams] = useState({});

  const handleAudit = async (record: any) => {
    try {
      const res = await auditInventory(record.id);
      if (res.consistent) {
        message.success(`${record.name} 库存审计通过：数据一致`);
      } else {
        Modal.error({
          title: '库存审计异常',
          content: (
            <div>
              <p>商品：{record.name} 数据不一致！</p>
              {res.issues.map((issue: any, index: number) => (
                <div key={index} className="leixi-p-8 leixi-mb-8" style={{ background: '#fff1f0', border: '1px solid #ffccc7' }}>
                  <Tag color="red">{issue.type}</Tag>
                  <p>期望：{issue.expected}，实际：{issue.actual} (差异：{issue.diff})</p>
                  {issue.skuName && <p>SKU: {issue.skuName}</p>}
                </div>
              ))}
            </div>
          ),
        });
      }
    } catch (error) {
      message.error('审计失败');
    }
  };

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
          {canAudit && (
            <a onClick={() => handleAudit(record)}>
              <AuditOutlined /> 审计
            </a>
          )}
          <Popconfirm
            title="确认删除该商品吗？"
            onConfirm={async () => {
              await deleteProduct(record.id);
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
        headerTitle="商品列表"
        actionRef={actionRef}
        rowKey="id"
        search={false}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => history.push('/products/create')}
          >
            <PlusOutlined /> 新建商品
          </Button>,
        ]}
        params={searchParams}
        request={async (params) => {
          const data = await queryProducts({ ...params, ...searchParams });
          return { data: data.items, total: data.total };
        }}
        columns={columns}
      />
    </PageContainer>
  );
}
