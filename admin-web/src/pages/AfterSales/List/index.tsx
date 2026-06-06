/**
 * 售后管理
 */
import React, { useRef } from 'react';
import { PageContainer, ProTable, ActionType, ProColumns } from '@ant-design/pro-components';
import { Button, message, Space } from 'antd';
import { request } from 'umi';

export default function AfterSalesList() {
  const actionRef = useRef<ActionType>();

  const columns: ProColumns<any>[] = [
    {
      title: '售后单号',
      dataIndex: 'afterSaleNo',
    },
    {
      title: '订单号',
      dataIndex: ['order', 'orderNo'],
      search: false,
    },
    {
      title: '类型',
      dataIndex: 'type',
      valueEnum: {
        refund_only: { text: '仅退款' },
        return_refund: { text: '退货退款' },
      },
    },
    {
      title: '申请金额',
      dataIndex: 'refundAmount',
      valueType: 'money',
      search: false,
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueEnum: {
        pending: { text: '待审核', status: 'Default' },
        approved: { text: '已同意', status: 'Processing' },
        rejected: { text: '已拒绝', status: 'Error' },
        returning: { text: '退货中', status: 'Processing' },
        completed: { text: '已完成', status: 'Success' },
      },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <a onClick={() => message.info('详情/审核功能开发中...')}>详情</a>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<any>
        headerTitle="售后申请列表"
        actionRef={actionRef}
        rowKey="id"
        search={false}
        request={async () => {
          const res = await request('/api/admin/after-sales', { method: 'GET' });
          return { data: res.data, success: true };
        }}
        columns={columns}
      />
    </PageContainer>
  );
}
