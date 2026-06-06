import React from 'react';
import { PageContainer } from '@ant-design/pro-components';
import { Tabs } from 'antd';
import CouponList from './Coupons';
import DiscountRulesList from './Discounts';
import HomeConfig from './HomeConfig';

export default function MarketingPage() {
  const items = [
    { key: 'coupons', label: '优惠券管理', children: <CouponList /> },
    { key: 'discounts', label: '折扣规则管理', children: <DiscountRulesList /> },
    { key: 'home', label: '首页配置', children: <HomeConfig /> },
  ];

  return (
    <PageContainer title="营销管理中心">
      <Tabs type="card" items={items} />
    </PageContainer>
  );
}
