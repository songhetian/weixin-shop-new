/**
 * 账号管理与角色绑定页面
 */
import { PageContainer, ProTable, ProColumns, ModalForm, ProFormText, ProFormSelect, ProFormSwitch } from '@ant-design/pro-components';
import { Button, Popconfirm, message, Space, Tag } from 'antd';
import { queryAdmins, deleteAdmin, createAdmin, updateAdmin, queryRoles } from '@/services/user';
import { PlusOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';

export default function AdminAccountList() {
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<any>();
  const [roles, setRoles] = useState<any[]>([]);

  // 获取角色列表用于下拉选择
  useEffect(() => {
    queryRoles().then(setRoles);
  }, []);

  const columns: ProColumns<any>[] = [
    { title: '姓名', dataIndex: 'name', width: 120 },
    { title: '邮箱', dataIndex: 'email' },
    { 
      title: '所属角色', 
      dataIndex: ['role', 'name'],
      render: (_, record) => <Tag color="cyan">{record.role?.name || '无角色'}</Tag>
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      valueEnum: {
        true: { text: '正常', status: 'Success' },
        false: { text: '禁用', status: 'Error' },
      },
    },
    { title: '创建时间', dataIndex: 'createdAt', valueType: 'dateTime', hideInSearch: true },
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      render: (_, record) => (
        <Space>
          <a onClick={() => { setCurrentRow(record); setModalVisible(true); }}>
            编辑
          </a>
          <Popconfirm
            title="确认删除该账号吗？"
            onConfirm={async () => {
              await deleteAdmin(record.id);
              message.success('删除成功');
              window.location.reload();
            }}
          >
            <a style={{ color: '#ff4d4f' }}>删除</a>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable
        headerTitle="管理员账号列表"
        rowKey="id"
        request={async (params) => {
          const res = await queryAdmins({
            page: params.current,
            pageSize: params.pageSize,
            keyword: params.name,
          });
          return { data: res.items, total: res.total };
        }}
        toolBarRender={() => [
          <Button type="primary" onClick={() => { setCurrentRow(undefined); setModalVisible(true); }}>
            <PlusOutlined /> 新建账号
          </Button>
        ]}
        columns={columns}
      />

      <ModalForm
        title={currentRow ? '编辑账号' : '新建账号'}
        visible={modalVisible}
        onVisibleChange={setModalVisible}
        initialValues={currentRow ? { ...currentRow, roleId: currentRow.roleId } : { isActive: true }}
        onFinish={async (values) => {
          if (currentRow) {
            await updateAdmin(currentRow.id, values);
            message.success('更新成功');
          } else {
            await createAdmin(values);
            message.success('创建成功');
          }
          setModalVisible(false);
          window.location.reload();
          return true;
        }}
        modalProps={{ destroyOnClose: true }}
      >
        <ProFormText name="name" label="姓名" rules={[{ required: true }]} />
        <ProFormText name="email" label="邮箱" rules={[{ required: true, type: 'email' }]} />
        {/* 新建时必填密码，编辑时选填 */}
        <ProFormText.Password 
          name="password" 
          label="密码" 
          rules={[{ required: !currentRow, message: '请输入密码' }]} 
          placeholder={currentRow ? '留空表示不修改' : '请输入密码'}
        />
        <ProFormSelect
          name="roleId"
          label="分配角色"
          options={roles.map(r => ({ label: r.name, value: r.id }))}
          rules={[{ required: true }]}
        />
        <ProFormSwitch name="isActive" label="账号启用状态" />
      </ModalForm>
    </PageContainer>
  );
}
