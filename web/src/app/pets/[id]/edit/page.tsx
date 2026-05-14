'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Form, Input, Button, Typography, Select, DatePicker, InputNumber, Switch, message } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter, useParams } from 'next/navigation';
import dayjs from 'dayjs';
import api from '@/lib/api';
import { usePetsStore } from '@/store/pets';

const { Content } = Layout;
const { Title } = Typography;

export default function EditPetPage() {
  const router = useRouter();
  const params = useParams();
  const { updatePet } = usePetsStore();
  const [loading, setLoading] = useState(false);
  const [pet, setPet] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadPet();
  }, [params.id]);

  const loadPet = async () => {
    try {
      const res = await api.get(`/pets/${params.id}`);
      const petData = res.data.pet;
      setPet(petData);

      // 设置表单值
      form.setFieldsValue({
        name: petData.name,
        type: petData.type,
        breed: petData.breed,
        gender: petData.gender,
        birthday: petData.birthday ? dayjs(petData.birthday) : undefined,
        weight: petData.weight,
        bodyType: petData.bodyType,
        isNeutered: petData.isNeutered,
        specialMark: petData.specialMark,
        personality: petData.personality ? JSON.parse(petData.personality) : [],
        favoriteFood: petData.favoriteFood,
        favoriteToy: petData.favoriteToy,
        afraidOf: petData.afraidOf,
        homeDate: petData.homeDate ? dayjs(petData.homeDate) : undefined,
      });
    } catch (error) {
      message.error('加载宠物信息失败');
      router.push('/pets');
    }
  };

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const res = await api.put(`/pets/${params.id}`, {
        ...values,
        birthday: values.birthday?.toISOString(),
        homeDate: values.homeDate?.toISOString(),
      });

      updatePet(params.id as string, res.data.pet);
      message.success('更新成功');
      router.push(`/pets/${params.id}`);
    } catch (error: any) {
      message.error(error.response?.data?.error || '更新失败');
    } finally {
      setLoading(false);
    }
  };

  if (!pet) {
    return (
      <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
        <Content style={{ padding: 20, maxWidth: 480, margin: '0 auto', width: '100%' }}>
          <div style={{ textAlign: 'center', padding: 100 }}>加载中...</div>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => router.back()}
          />
          <Title level={4} style={{ margin: '0 auto' }}>编辑宠物</Title>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Card title="基本信息" style={{ marginBottom: 16 }}>
            <Form.Item
              name="name"
              label="宠物名字"
              rules={[{ required: true, message: '请输入宠物名字' }]}
            >
              <Input maxLength={10} />
            </Form.Item>

            <Form.Item name="breed" label="品种">
              <Input />
            </Form.Item>

            <Form.Item name="gender" label="性别">
              <Select
                options={[
                  { label: '公', value: 'male' },
                  { label: '母', value: 'female' },
                  { label: '未确定', value: 'unknown' },
                ]}
              />
            </Form.Item>

            <Form.Item name="birthday" label="生日">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="homeDate" label="到家日期">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Card>

          <Card title="身体信息" style={{ marginBottom: 16 }}>
            <Form.Item name="weight" label="体重（kg）">
              <InputNumber min={0} max={100} step={0.1} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="bodyType" label="体型">
              <Select
                options={[
                  { label: '偏瘦', value: 'thin' },
                  { label: '标准', value: 'normal' },
                  { label: '偏胖', value: 'fat' },
                ]}
              />
            </Form.Item>

            <Form.Item name="isNeutered" label="是否绝育" valuePropName="checked">
              <Switch checkedChildren="是" unCheckedChildren="否" />
            </Form.Item>

            <Form.Item name="specialMark" label="特殊标记">
              <Input />
            </Form.Item>
          </Card>

          <Card title="偏好习惯" style={{ marginBottom: 16 }}>
            <Form.Item name="personality" label="性格标签">
              <Select
                mode="multiple"
                options={[
                  { label: '活泼', value: '活泼' },
                  { label: '安静', value: '安静' },
                  { label: '黏人', value: '黏人' },
                  { label: '独立', value: '独立' },
                  { label: '胆小', value: '胆小' },
                  { label: '好奇', value: '好奇' },
                  { label: '吃货', value: '吃货' },
                ]}
              />
            </Form.Item>

            <Form.Item name="favoriteFood" label="喜欢的食物">
              <Input />
            </Form.Item>

            <Form.Item name="favoriteToy" label="喜欢的玩具/活动">
              <Input />
            </Form.Item>

            <Form.Item name="afraidOf" label="害怕的事物">
              <Input />
            </Form.Item>
          </Card>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            style={{ height: 48, marginBottom: 32 }}
          >
            保存修改
          </Button>
        </Form>
      </Content>
    </Layout>
  );
}
