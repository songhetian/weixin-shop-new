/**
 * 优惠券列表页面
 */
import { PageContainer, ProTable, ProColumns } from '@ant-design/pro-components';
import { Button } from 'antd';
import { queryCoupons } from '@/services/marketing';
import { PlusOutlined } from '@ant-design/icons';

export default function CouponList() {
  const columns: ProColumns<any>[] = [
    { title: '名称', dataIndex: 'name' },
    { title: '类型', dataIndex: 'type' },
    { title: '面值', dataIndex: 'value' },
    { title: '总数', dataIndex: 'totalCount' },
    { title: '剩余', render: (_, r) => r.totalCount - r.receivedCount },
  ];

  return (
    <PageContainer>
      <ProTable
        headerTitle="优惠券列表"
        rowKey="id"
        request={async () => {
          const data = await queryCoupons();
          return { data, total: data.length };
        }}
        toolBarRender={() => [<Button type="primary"><PlusOutlined /> 新建</Button>]}
        columns={columns}
      />
    </PageContainer>
  );
}
