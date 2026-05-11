/**
 * 订单详情页面
 */
import { PageContainer, ProDescriptions } from '@ant-design/pro-components';
import { Card, Button, Modal, Form, Input, Select, message, Space, Tag } from 'antd';
import { useParams } from 'umi';
import { useState, useEffect } from 'react';
import { queryOrder, shipOrder, queryExpressCompanies } from '@/services/order';
import { interceptShipment } from '@/services/inventory';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>();
  const [isShipModalVisible, setIsShipModalVisible] = useState(false);
  const [isInterceptModalVisible, setIsInterceptModalVisible] = useState(false);
  const [expressCompanies, setExpressCompanies] = useState<any[]>([]);
  const [interceptForm] = Form.useForm();

  useEffect(() => {
    if (id) {
      queryOrder(id).then(setOrder);
      queryExpressCompanies().then(setExpressCompanies);
    }
  }, [id]);

  const handleShip = async (values: any) => {
    await shipOrder(id!, values);
    message.success('发货成功');
    setIsShipModalVisible(false);
    queryOrder(id!).then(setOrder);
  };

  const handleIntercept = async (values: any) => {
    if (!order?.shipment?.id) return;
    try {
      await interceptShipment(order.shipment.id, values.reason);
      message.success('拦截请求已提交');
      setIsInterceptModalVisible(false);
      queryOrder(id!).then(setOrder);
    } catch (error) {
      message.error('拦截失败');
    }
  };

  if (!order) return null;

  return (
    <PageContainer title={`订单详情: ${order.orderNo}`}>
      <Card>
        <ProDescriptions column={2} dataSource={order}>
          <ProDescriptions.Item label="状态">
            <Tag color={
              order.status === 'completed' ? 'green' : 
              order.status === 'cancelled' ? 'red' : 
              order.status === 'shipped' ? 'blue' : 'orange'
            }>
              {order.status}
            </Tag>
          </ProDescriptions.Item>
          <ProDescriptions.Item label="总金额">{order.finalAmount}</ProDescriptions.Item>
        </ProDescriptions>
        
        <Space style={{ marginTop: 16 }}>
          {order.status === 'paid' && (
            <Button type="primary" onClick={() => setIsShipModalVisible(true)}>发货</Button>
          )}
          {order.status === 'shipped' && order.shipment?.status !== 'intercepted' && (
            <Button danger onClick={() => setIsInterceptModalVisible(true)}>物流拦截</Button>
          )}
        </Space>
      </Card>

      <Modal
        title="订单发货"
        visible={isShipModalVisible}
        onCancel={() => setIsShipModalVisible(false)}
        footer={null}
      >
        <Form onFinish={handleShip} layout="vertical">
          <Form.Item name="expressCompanyId" label="快递公司" rules={[{ required: true }]}>
            <Select options={expressCompanies.map(c => ({ label: c.name, value: c.id }))} />
          </Form.Item>
          <Form.Item name="trackingNo" label="快递单号" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>确认发货</Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="物流拦截"
        visible={isInterceptModalVisible}
        onCancel={() => setIsInterceptModalVisible(false)}
        onOk={() => interceptForm.submit()}
        okText="确认拦截"
        okButtonProps={{ danger: true }}
      >
        <Form form={interceptForm} onFinish={handleIntercept} layout="vertical">
          <Form.Item name="reason" label="拦截原因" rules={[{ required: true, message: '请输入拦截原因' }]}>
            <Input.TextArea rows={4} placeholder="例如：用户申请退款、地址错误等" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
}

