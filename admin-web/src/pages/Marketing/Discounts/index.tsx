/**
 * 折扣规则列表页面
 */
import { PageContainer, ProTable, ProColumns } from '@ant-design/pro-components';
import { Button, Popconfirm, message } from 'antd';
import { queryDiscountRules, deleteDiscountRule } from '@/services/marketing';
import { PlusOutlined } from '@ant-design/icons';

export default function DiscountRulesList() {
  const columns: ProColumns<any>[] = [
    { title: '规则名称', dataIndex: 'name' },
    { title: '类型', dataIndex: 'type' },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => (
        <Popconfirm
          title="确认删除吗？"
          onConfirm={async () => {
            await deleteDiscountRule(record.id);
            message.success('删除成功');
          }}
        >
          <a>删除</a>
        </Popconfirm>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable
        headerTitle="折扣规则列表"
        rowKey="id"
        request={async () => {
          const data = await queryDiscountRules();
          return { data, total: data.length };
        }}
        toolBarRender={() => [<Button type="primary"><PlusOutlined /> 新建</Button>]}
        columns={columns}
      />
    </PageContainer>
  );
}
