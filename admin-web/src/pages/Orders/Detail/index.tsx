/**
 * 订单详情页面
 */
import { PageContainer, ProDescriptions } from '@ant-design/pro-components';
import { Card, Button, Modal, Form, Input, Select, message } from 'antd';
import { useParams } from 'umi';
import { useState, useEffect } from 'react';
import { queryOrder, shipOrder, queryExpressCompanies } from '@/services/order';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>();
  const [isShipModalVisible, setIsShipModalVisible] = useState(false);
  const [expressCompanies, setExpressCompanies] = useState<any[]>([]);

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

  if (!order) return null;

  return (
    <PageContainer title={`订单详情: ${order.orderNo}`}>
      <Card>
        <ProDescriptions column={2} dataSource={order}>
          <ProDescriptions.Item label="状态">{order.status}</ProDescriptions.Item>
          <ProDescriptions.Item label="总金额">{order.finalAmount}</ProDescriptions.Item>
        </ProDescriptions>
        {order.status === 'paid' && (
          <Button type="primary" onClick={() => setIsShipModalVisible(true)}>发货</Button>
        )}
      </Card>

      <Modal
        title="订单发货"
        visible={isShipModalVisible}
        onCancel={() => setIsShipModalVisible(false)}
        onOk={() => { /* 表单提交逻辑 */ }}
      >
        <Form onFinish={handleShip}>
          <Form.Item name="expressCompanyId" label="快递公司" rules={[{ required: true }]}>
            <Select options={expressCompanies.map(c => ({ label: c.name, value: c.id }))} />
          </Form.Item>
          <Form.Item name="trackingNo" label="快递单号" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
}
