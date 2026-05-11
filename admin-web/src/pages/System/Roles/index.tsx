/**
 * 角色管理与权限配置页面
 */
import { PageContainer, ProTable, ProColumns, ModalForm, ProFormText, ProFormTextArea, ProFormCheckbox } from '@ant-design/pro-components';
import { Button, Popconfirm, message, Tag, Space, Modal } from 'antd';
import { queryRoles, deleteRole, createRole, updateRole } from '@/services/user';
import { PlusOutlined, LockOutlined } from '@ant-design/icons';
import { useState } from 'react';

// 系统所有权限列表
const ALL_PERMISSIONS = [
  { label: '商品查看', value: 'product:view' },
  { label: '商品创建', value: 'product:create' },
  { label: '商品更新', value: 'product:update' },
  { label: '商品删除', value: 'product:delete' },
  { label: '订单查看', value: 'order:view' },
  { label: '订单更新', value: 'order:update' },
  { label: '订单发货', value: 'order:ship' },
  { label: '优惠券管理', value: 'coupon:manage' },
  { label: '折扣管理', value: 'discount:manage' },
  { label: '用户管理', value: 'user:manage' },
  { label: '角色管理', value: 'role:manage' },
  { label: '账号管理', value: 'account:manage' },
  { label: '日志查看', value: 'log:view' },
];

export default function RoleList() {
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<any>();

  const columns: ProColumns<any>[] = [
    { title: '角色名称', dataIndex: 'name', width: 120 },
    { title: '描述', dataIndex: 'description', ellipsis: true },
    { 
      title: '权限数量', 
      render: (_, record) => <Tag color="blue">{record.permissions?.length || 0} 个权限</Tag> 
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (_, record) => (
        <Space>
          <a onClick={() => { setCurrentRow(record); setModalVisible(true); }}>
            编辑
          </a>
          <Popconfirm
            title="确认删除吗？"
            onConfirm={async () => {
              await deleteRole(record.id);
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
        headerTitle="角色列表"
        rowKey="id"
        request={async () => {
          const res = await queryRoles();
          return { data: res, total: res.length };
        }}
        toolBarRender={() => [
          <Button type="primary" onClick={() => { setCurrentRow(undefined); setModalVisible(true); }}>
            <PlusOutlined /> 新建角色
          </Button>
        ]}
        columns={columns}
        pagination={false}
        search={false}
      />

      <ModalForm
        title={currentRow ? '编辑角色' : '新建角色'}
        visible={modalVisible}
        onVisibleChange={setModalVisible}
        initialValues={currentRow}
        onFinish={async (values) => {
          if (currentRow) {
            await updateRole(currentRow.id, values);
            message.success('更新成功');
          } else {
            await createRole(values);
            message.success('创建成功');
          }
          setModalVisible(false);
          window.location.reload();
          return true;
        }}
        modalProps={{ destroyOnClose: true }}
      >
        <ProFormText name="name" label="角色名称" rules={[{ required: true }]} />
        <ProFormTextArea name="description" label="描述" />
        <ProFormCheckbox.Group
          name="permissions"
          label="权限分配"
          options={ALL_PERMISSIONS}
          rules={[{ required: true, message: '请至少选择一个权限' }]}
        />
      </ModalForm>
    </PageContainer>
  );
}
