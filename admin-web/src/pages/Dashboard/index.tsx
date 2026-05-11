import {
  PageContainer,
  ProCard,
  StatisticCard,
} from '@ant-design/pro-components';
import { Row, Col, Spin, Empty } from 'antd';
import { useState, useEffect } from 'react';
import { Line, Pie, Bar } from '@ant-design/plots';
import {
  getOverview,
  getSalesTrend,
  getCategoryDistribution,
  getTopProducts,
  getOrderStatusDistribution,
} from '@/services/statistics';

const { Statistic } = StatisticCard;

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>();
  const [salesTrend, setSalesTrend] = useState<any[]>([]);
  const [categoryDist, setCategoryDist] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [orderStatusDist, setOrderStatusDist] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [ov, trend, cat, top, status] = await Promise.all([
          getOverview(),
          getSalesTrend(),
          getCategoryDistribution(),
          getTopProducts(),
          getOrderStatusDistribution(),
        ]);
        setOverview(ov.data);
        setSalesTrend(trend.data);
        setCategoryDist(cat.data);
        setTopProducts(top.data);
        setOrderStatusDist(status.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: 100, textAlign: 'center' }}>
        <Spin size="large" tip="看板数据加载中..." />
      </div>
    );
  }

  if (!overview) return <Empty description="暂无统计数据" />;

  // 图表配置
  const lineConfig = {
    data: salesTrend,
    xField: 'date',
    yField: 'value',
    seriesField: 'type',
    smooth: true,
    animation: {
      appear: {
        animation: 'path-in',
        duration: 1000,
      },
    },
  };

  const pieConfig = {
    appendPadding: 10,
    angleField: 'value',
    colorField: 'type',
    radius: 0.8,
    label: {
      type: 'outer',
      content: '{name} {percentage}',
    },
    interactions: [{ type: 'element-active' }],
  };

  const barConfig = {
    data: topProducts,
    xField: 'value',
    yField: 'type',
    seriesField: 'type',
    legend: { position: 'top-left' as any },
  };

  return (
    <PageContainer title="业务概览看板">
      {/* 第一行：核心指标 */}
      <ProCard gutter={16} ghost style={{ marginBottom: 16 }}>
        <ProCard colSpan={6} layout="center" bordered>
          <StatisticCard
            statistic={{
              title: '今日销售额',
              value: overview.todaySales,
              precision: 2,
              prefix: '¥',
              valueStyle: { color: '#E72522' },
            }}
          />
        </ProCard>
        <ProCard colSpan={6} layout="center" bordered>
          <StatisticCard
            statistic={{
              title: '今日订单量',
              value: overview.todayOrders,
              suffix: '单',
            }}
          />
        </ProCard>
        <ProCard colSpan={6} layout="center" bordered>
          <StatisticCard
            statistic={{
              title: '总成交额',
              value: overview.totalSales,
              precision: 2,
              prefix: '¥',
            }}
          />
        </ProCard>
        <ProCard colSpan={6} layout="center" bordered>
          <StatisticCard
            statistic={{
              title: '用户总数',
              value: overview.totalUsers,
              suffix: '人',
            }}
          />
        </ProCard>
      </ProCard>

      {/* 第二行：销售趋势图 */}
      <ProCard title="最近 30 天销售趋势" headerBordered bordered style={{ marginBottom: 16 }}>
        <div style={{ height: 350 }}>
          <Line {...lineConfig} />
        </div>
      </ProCard>

      {/* 第三行：多维度分布 */}
      <Row gutter={16}>
        <Col span={12}>
          <ProCard title="品类销售贡献占比" headerBordered bordered style={{ height: 450 }}>
            <Pie {...pieConfig} data={categoryDist} />
          </ProCard>
        </Col>
        <Col span={12}>
          <ProCard title="订单状态分布" headerBordered bordered style={{ height: 450 }}>
            <Pie {...pieConfig} data={orderStatusDist} innerRadius={0.6} />
          </ProCard>
        </Col>
      </Row>

      {/* 第四行：商品排行 */}
      <ProCard title="热销商品排行 TOP 10" headerBordered bordered style={{ marginTop: 16 }}>
        <div style={{ height: 400 }}>
          <Bar {...barConfig} />
        </div>
      </ProCard>
    </PageContainer>
  );
}
