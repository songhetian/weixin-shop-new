/**
 * 账号管理页面
 */
import { PageContainer, ProTable, ProColumns } from '@ant-design/pro-components';
import { Button, Popconfirm, message } from 'antd';
import { queryAdmins, deleteAdmin } from '@/services/user';
import { PlusOutlined } from '@ant-design/icons';

export default function AdminAccountList() {
  const columns: ProColumns<any>[] = [
    { title: '姓名', dataIndex: 'name' },
    { title: '邮箱', dataIndex: 'email' },
    { title: '角色', dataIndex: ['role', 'name'] },
    {
      title: '状态',
      dataIndex: 'isActive',
      valueEnum: { true: { text: '启用', status: 'Success' }, false: { text: '禁用', status: 'Default' } },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => (
        <Popconfirm
          title="确认删除该账号吗？"
          onConfirm={async () => {
            await deleteAdmin(record.id);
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
        headerTitle="管理员账号列表"
        rowKey="id"
        request={async (params) => {
          const data = await queryAdmins({
            page: params.current,
            pageSize: params.pageSize,
            keyword: params.name,
          });
          return { data: data.items, total: data.total };
        }}
        toolBarRender={() => [<Button type="primary"><PlusOutlined /> 新建</Button>]}
        columns={columns}
      />
    </PageContainer>
  );
}
