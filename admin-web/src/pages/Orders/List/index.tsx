import { PageContainer, ProTable, ProColumns } from '@ant-design/pro-components';
import { Tag, Space } from 'antd';
import { queryOrders } from '@/services/order';
import { history } from 'umi';

export default function OrderList() {
  const columns: ProColumns<any>[] = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
    },
    {
      title: '实付金额',
      dataIndex: 'finalAmount',
      valueType: 'money',
      search: false,
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      valueEnum: {
        pending: { text: '待支付', status: 'Default' },
        paid: { text: '已支付', status: 'Processing' },
        shipped: { text: '已发货', status: 'Processing' },
        completed: { text: '已完成', status: 'Success' },
        cancelled: { text: '已取消', status: 'Error' },
      },
    },
    {
      title: '下单时间',
      dataIndex: 'createdAt',
      valueType: 'dateTime',
      search: false,
    },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <a onClick={() => history.push(`/orders/detail/${record.id}`)}>详情</a>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<any>
        headerTitle="订单列表"
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        request={async (params) => {
          const data = await queryOrders({ ...params });
          return { data: data.items, total: data.total };
        }}
        columns={columns}
      />
    </PageContainer>
  );
}
