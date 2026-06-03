import {
  PageContainer,
  ProTable,
  ProColumns,
} from '@ant-design/pro-components';
import { Space, Typography } from 'antd';
import { queryOrders } from '@/services/order';
import { history } from 'umi';

const { Text } = Typography;

export default function OrderList() {
  const columns: ProColumns<any>[] = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      render: (text) => <Text className="leixi-text-primary">{text}</Text>,
    },
    {
      title: '实付金额',
      dataIndex: 'finalAmount',
      valueType: 'money',
      search: false,
      render: (text) => <Text className="leixi-text-secondary">{text}</Text>,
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
      render: (text) => <Text className="leixi-text-secondary">{text}</Text>,
    },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <a onClick={() => history.push(`/orders/detail/${record.id}`)}>
            详情
          </a>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <div className="leixi-search-area">
        <ProTable<any>
          headerTitle="订单列表"
          rowKey="id"
          search={{
            labelWidth: 'auto',
            filterType: 'query',
          }}
          request={async (params) => {
            
            const { current, pageSize, ...rest } = params;
            const data = await queryOrders({
              page: current || 1,
              pageSize: pageSize || 10,
              ...rest,
            });
            return { data: data.data, total: data.meta.total };
          }}
          columns={columns}
          tableStyle={{ borderRadius: '8px', overflow: 'hidden' }}
        />
      </div>
    </PageContainer>
  );
}
