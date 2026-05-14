'use client';

import React, { useState, useRef } from 'react';
import { Layout, Card, Form, Input, Button, Typography, Space, Select, DatePicker, InputNumber, Switch, message, Steps } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, CheckOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { usePetsStore } from '@/store/pets';

const { Content } = Layout;
const { Title, Text } = Typography;

const breeds = {
  cat: [
    '英国短毛猫', '美国短毛猫', '布偶猫', '暹罗猫', '波斯猫',
    '缅因猫', '苏格兰折耳猫', '俄罗斯蓝猫', '孟加拉猫', '阿比西尼亚猫',
    '中华田园猫', '其他',
  ],
  dog: [
    '金毛寻回犬', '拉布拉多', '德国牧羊犬', '法国斗牛犬', '柯基',
    '泰迪', '哈士奇', '柴犬', '萨摩耶', '博美',
    '中华田园犬', '其他',
  ],
};

export default function CreatePetPage() {
  const router = useRouter();
  const { addPet } = usePetsStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [petType, setPetType] = useState<string>('cat');
  const allValuesRef = useRef<Record<string, any>>({});

  const steps = [
    { title: '基本信息' },
    { title: '身体信息' },
    { title: '偏好习惯' },
  ];

  const handleNext = async () => {
    try {
      await form.validateFields();
      setCurrentStep(currentStep + 1);
    } catch (error) {
      console.log('验证失败:', error);
    }
  };

  const handlePrev = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    try {
      await form.validateFields();
      const values = { ...allValuesRef.current, ...form.getFieldsValue() };
      setLoading(true);

      const res = await api.post('/pets', {
        ...values,
        birthday: values.birthday?.toISOString(),
        homeDate: values.homeDate?.toISOString(),
        personality: values.personality || [],
      });

      addPet(res.data.pet);
      message.success('宠物创建成功！');
      router.push('/pets');
    } catch (error: any) {
      message.error(error.response?.data?.error || '创建失败');
    } finally {
      setLoading(false);
    }
  };

  const handleValuesChange = (_: any, allValues: Record<string, any>) => {
    allValuesRef.current = { ...allValuesRef.current, ...allValues };
  };

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => router.back()}
          />
          <Title level={4} style={{ margin: '0 auto' }}>添加宠物</Title>
        </div>

        <Steps current={currentStep} items={steps} style={{ marginBottom: 24 }} />

        <Form
          form={form}
          layout="vertical"
          initialValues={{
            type: 'cat',
            gender: 'unknown',
          }}
          onValuesChange={handleValuesChange}
        >
          {/* 步骤1：基本信息 */}
          {currentStep === 0 && (
            <Card>
              <Form.Item
                name="name"
                label="宠物名字"
                rules={[{ required: true, message: '请输入宠物名字' }]}
              >
                <Input placeholder="给它起个名字吧" maxLength={10} />
              </Form.Item>

              <Form.Item
                name="type"
                label="宠物类型"
                rules={[{ required: true, message: '请选择宠物类型' }]}
              >
                <Select
                  onChange={(value) => setPetType(value)}
                  options={[
                    { label: '🐱 猫咪', value: 'cat' },
                    { label: '🐶 狗狗', value: 'dog' },
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="breed"
                label="品种"
                rules={[{ required: true, message: '请选择品种' }]}
              >
                <Select
                  showSearch
                  placeholder="选择品种"
                  options={breeds[petType as keyof typeof breeds].map(b => ({
                    label: b,
                    value: b,
                  }))}
                />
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

              <Form.Item name="birthday" label="生日（选填）">
                <DatePicker style={{ width: '100%' }} placeholder="选择生日" />
              </Form.Item>

              <Form.Item name="homeDate" label="到家日期（选填）">
                <DatePicker style={{ width: '100%' }} placeholder="选择到家日期" />
              </Form.Item>
            </Card>
          )}

          {/* 步骤2：身体信息 */}
          {currentStep === 1 && (
            <Card>
              <Form.Item name="weight" label="体重（kg）">
                <InputNumber
                  min={0}
                  max={100}
                  step={0.1}
                  style={{ width: '100%' }}
                  placeholder="输入体重"
                />
              </Form.Item>

              <Form.Item name="bodyType" label="体型">
                <Select
                  placeholder="选择体型"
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

              <Form.Item name="specialMark" label="特殊标记（选填）">
                <Input placeholder="如：折耳、卷尾、异瞳等" />
              </Form.Item>
            </Card>
          )}

          {/* 步骤3：偏好习惯 */}
          {currentStep === 2 && (
            <Card>
              <Form.Item name="personality" label="性格标签（选填）">
                <Select
                  mode="multiple"
                  placeholder="选择性格标签"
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

              <Form.Item name="favoriteFood" label="喜欢的食物（选填）">
                <Input placeholder="如：鸡肉、鱼肉、罐头等" />
              </Form.Item>

              <Form.Item name="favoriteToy" label="喜欢的玩具/活动（选填）">
                <Input placeholder="如：逗猫棒、球、激光笔等" />
              </Form.Item>

              <Form.Item name="afraidOf" label="害怕的事物（选填）">
                <Input placeholder="如：洗澡、吸尘器、陌生人等" />
              </Form.Item>
            </Card>
          )}
        </Form>

        {/* 操作按钮 */}
        <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
          {currentStep > 0 && (
            <Button onClick={handlePrev} style={{ flex: 1 }}>
              上一步
            </Button>
          )}
          {currentStep < steps.length - 1 ? (
            <Button type="primary" onClick={handleNext} style={{ flex: 1 }}>
              下一步
            </Button>
          ) : (
            <Button
              type="primary"
              onClick={handleSubmit}
              loading={loading}
              style={{ flex: 1 }}
            >
              完成创建
            </Button>
          )}
        </div>
      </Content>
    </Layout>
  );
}
