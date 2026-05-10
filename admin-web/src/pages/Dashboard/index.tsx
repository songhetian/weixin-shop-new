/**
 * 仪表盘看板
 */
import { PageContainer, StatisticCard } from '@ant-design/pro-components';
import { Row, Col, Card } from 'antd';
import { useState, useEffect } from 'react';
import { request } from 'umi';

export default function Dashboard() {
  const [data, setData] = useState<any>();

  useEffect(() => {
    request('/api/admin/statistics/dashboard').then((res) => setData(res.data));
  }, []);

  if (!data) return null;

  return (
    <PageContainer>
      <Row gutter={16}>
        <Col span={6}>
          <StatisticCard statistic={{ title: '今日销售额', value: data.overview.todaySales }} />
        </Col>
        <Col span={6}>
          <StatisticCard statistic={{ title: '总销售额', value: data.overview.totalSales }} />
        </Col>
        <Col span={6}>
          <StatisticCard statistic={{ title: '今日订单', value: data.overview.todayOrders }} />
        </Col>
        <Col span={6}>
          <StatisticCard statistic={{ title: '总订单', value: data.overview.totalOrders }} />
        </Col>
      </Row>
    </PageContainer>
  );
}
