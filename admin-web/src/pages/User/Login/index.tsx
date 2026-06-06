/**
 * 登录页面
 */

import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { LoginForm, ProFormText } from '@ant-design/pro-components';
import { useModel, useNavigate } from '@umijs/max';
import { useState } from 'react';
import { login } from '@/services/user';
import { setToken } from '@/utils/request';
import { msg } from '@/utils/antd';
import styles from './index.less';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const { setInitialState } = useModel('@@initialState');
  const navigate = useNavigate();

  const handleSubmit = async (values: {
    email: string;
    password: string;
  }) => {
    setLoading(true);
    try {
      const result = await login(values);
      msg.success('登录成功');

      // 保存 Token
      setToken(result.accessToken);

      // 获取用户信息
      await setInitialState((s: any) => ({
        ...s,
        currentUser: {
          id: result.admin.id,
          name: result.admin.name,
          email: result.admin.email,
          role: result.admin.role,
          permissions: result.admin.role.permissions,
        },
      }));

      // 跳转到首页
      navigate('/');
    } catch (error) {
      console.error('登录失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <LoginForm
          title="微信小程序商城管理系统"
          subTitle="欢迎登录"
          onFinish={handleSubmit}
          loading={loading}
        >
          <ProFormText
            name="email"
            fieldProps={{
              size: 'large',
              prefix: <UserOutlined />,
            }}
            placeholder="请输入邮箱"
            rules={[
              {
                required: true,
                message: '请输入邮箱',
              },
              {
                type: 'email',
                message: '邮箱格式不正确',
              },
            ]}
          />
          <ProFormText.Password
            name="password"
            fieldProps={{
              size: 'large',
              prefix: <LockOutlined />,
            }}
            placeholder="请输入密码"
            rules={[
              {
                required: true,
                message: '请输入密码',
              },
            ]}
          />
        </LoginForm>
      </div>
    </div>
  );
}
