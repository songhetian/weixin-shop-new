import { ProTable, ProColumns } from '@ant-design/pro-components';
import { Button, Popconfirm, message } from 'antd';
import { queryDiscountRules, deleteDiscountRule } from '@/services/marketing';
import { PlusOutlined } from '@ant-design/icons';
import LeixiSearch from '@/components/LeixiSearch';
import { useState } from 'react';

export default function DiscountRulesList() {
  const [params, setParams] = useState({});

  const columns: ProColumns<any>[] = [
    { title: <span className="font-bold text-slate-900">规则名称</span>, dataIndex: 'name' },
    { title: <span className="font-bold text-slate-900">类型</span>, dataIndex: 'type' },
    {
      title: <span className="font-bold text-slate-900">操作</span>,
      valueType: 'option',
      render: (_, record) => (
        <Popconfirm
          title="确认删除吗？"
          onConfirm={async () => {
            await deleteDiscountRule(record.id);
            message.success('删除成功');
          }}
        >
          <a className="text-slate-900 font-bold">删除</a>
        </Popconfirm>
      ),
    },
  ];

  return (
    <>
      <LeixiSearch onSearch={setParams} onReset={() => setParams({})} />
      <ProTable
        rowKey="id"
        params={params}
        request={async (p) => {
          const data = await queryDiscountRules(p);
          return { data, total: data.length };
        }}
        toolBarRender={() => [<Button type="primary"><PlusOutlined /> 新建</Button>]}
        columns={columns}
        search={false}
      />
    </>
  );
}
