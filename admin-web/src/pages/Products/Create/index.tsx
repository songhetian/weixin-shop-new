/**
 * 商品创建/编辑页面
 */

import {
  PageContainer,
  ProForm,
  ProFormText,
  ProFormDigit,
  ProFormSelect,
  ProFormList,
  ProFormGroup,
} from '@ant-design/pro-components';
import { Card, message } from 'antd';
import { useParams, history } from 'umi';
import { useEffect, useCallback } from 'react';
import { createProduct, updateProduct, queryProduct, queryCategories } from '@/services/product';
import { throttle } from '@/utils/traffic-control';

export default function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const [form] = ProForm.useForm();

  const handleSubmit = useCallback(throttle(async (values: any) => {
    if (id) {
      await updateProduct(id, values);
      message.success('更新成功');
    } else {
      await createProduct(values);
      message.success('创建成功');
    }
    history.push('/products/list');
  }, 2000), [id]);

  useEffect(() => {
    if (id) {
      queryProduct(id).then((data) => form.setFieldsValue(data));
    }
  }, [id]);

  return (
    <PageContainer title={id ? '编辑商品' : '新建商品'}>
      <Card>
        <ProForm
          form={form}
          onFinish={handleSubmit}
        >
          <ProFormText name="name" label="商品名称" rules={[{ required: true }]} />
          <ProFormGroup>
            <ProFormDigit name="price" label="价格" rules={[{ required: true }]} />
            <ProFormSelect
              name="categoryId"
              label="分类"
              rules={[{ required: true }]}
              request={async () => {
                const list = await queryCategories();
                return list.map((c) => ({ label: c.name, value: c.id }));
              }}
            />
            <ProFormSelect
              name="status"
              label="状态"
              valueEnum={{ draft: '草稿', active: '上架', inactive: '下架' }}
            />
          </ProFormGroup>
          <ProFormList
            name="skus"
            label="SKU 配置"
            creatorButtonProps={{ creatorButtonText: '添加 SKU' }}
          >
            <ProFormGroup>
              <ProFormText name="name" label="SKU 名称" />
              <ProFormText name="sku" label="SKU 编码" />
              <ProFormDigit name="price" label="价格" />
              <ProFormDigit name="stock" label="库存" />
            </ProFormGroup>
          </ProFormList>
        </ProForm>
      </Card>
    </PageContainer>
  );
}
