import { ProTable, ProColumns } from '@ant-design/pro-components';
import { Button } from 'antd';
import { queryCoupons } from '@/services/marketing';
import { PlusOutlined } from '@ant-design/icons';
import LeixiSearch from '@/components/LeixiSearch';
import { useState } from 'react';

export default function CouponList() {
  const [params, setParams] = useState({});

  const columns: ProColumns<any>[] = [
    { title: <span className="font-bold text-slate-900">名称</span>, dataIndex: 'name' },
    { title: <span className="font-bold text-slate-900">类型</span>, dataIndex: 'type' },
    { title: <span className="font-bold text-slate-900">面值</span>, dataIndex: 'value' },
    { title: <span className="font-bold text-slate-900">总数</span>, dataIndex: 'totalCount' },
    { title: <span className="font-bold text-slate-900">剩余</span>, render: (_, r: any) => r.totalCount - r.receivedCount },
  ];

  return (
    <>
      <LeixiSearch onSearch={setParams} onReset={() => setParams({})} />
      <ProTable
        rowKey="id"
        params={params}
        request={async (p) => {
          const data = await queryCoupons(p);
          return { data, total: data.length };
        }}
        toolBarRender={() => [<Button type="primary"><PlusOutlined /> 新建</Button>]}
        columns={columns}
        search={false}
      />
    </>
  );
}
