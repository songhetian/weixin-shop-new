/**
 * 角色管理页面
 */
import { PageContainer, ProTable, ProColumns } from '@ant-design/pro-components';
import { Button, Popconfirm, message } from 'antd';
import { queryRoles, deleteRole } from '@/services/user';
import { PlusOutlined } from '@ant-design/icons';

export default function RoleList() {
  const columns: ProColumns<any>[] = [
    { title: '角色名称', dataIndex: 'name' },
    { title: '权限代码', dataIndex: 'code' },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => (
        <Popconfirm
          title="确认删除吗？"
          onConfirm={async () => {
            await deleteRole(record.id);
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
        headerTitle="角色列表"
        rowKey="id"
        request={async () => {
          const data = await queryRoles();
          return { data, total: data.length };
        }}
        toolBarRender={() => [<Button type="primary"><PlusOutlined /> 新建</Button>]}
        columns={columns}
      />
    </PageContainer>
  );
}
