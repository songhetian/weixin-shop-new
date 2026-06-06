import React, { useMemo } from 'react';
import { Form, Row, Col, DatePicker, Button, Input } from 'antd';
import { debounce } from 'lodash';
import dayjs from 'dayjs';
import './index.less';

interface LeixiSearchProps {
  onSearch: (values: any) => void;
  onReset: () => void;
}

const LeixiSearch: React.FC<LeixiSearchProps> = ({ onSearch, onReset }) => {
  const [form] = Form.useForm();

  // 创建防抖函数，延迟 500ms
  const debouncedSearch = useMemo(
    () => debounce((values) => onSearch(values), 500),
    [onSearch],
  );

  const handleShortcut = (type: 'today' | 'last7days') => {
    let range: [dayjs.Dayjs, dayjs.Dayjs];
    const now = dayjs();
    if (type === 'today') {
      range = [now.startOf('day'), now.endOf('day')];
    } else {
      range = [now.subtract(7, 'day').startOf('day'), now.endOf('day')];
    }
    form.setFieldsValue({ dateRange: range });
    onSearch({ dateRange: range });
  };

  return (
    <div className="leixi-search-container">
      <Form form={form} onFinish={onSearch} layout="inline">
        <Row className="leixi-search-row" gutter={16}>
          <Col flex="1 1 auto">
            <Form.Item name="keyword" className="leixi-form-item" style={{ width: '100%' }}>
              <Input 
                placeholder="请输入关键词搜索" 
                onChange={(e) => debouncedSearch({ ...form.getFieldsValue(), keyword: e.target.value })} 
              />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item name="dateRange" className="leixi-form-item">
              <DatePicker.RangePicker onChange={(values) => onSearch({ ...form.getFieldsValue(), dateRange: values })} />
            </Form.Item>
          </Col>
          <Col>
            <div className="leixi-date-shortcuts">
              <Button onClick={() => handleShortcut('today')}>今天</Button>
              <Button onClick={() => handleShortcut('last7days')}>近7天</Button>
            </div>
          </Col>
          <Col>
            <Button type="primary" htmlType="submit">搜索</Button>
            <Button onClick={() => { form.resetFields(); onReset(); }}>重置</Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default LeixiSearch;
