'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Typography, Button, Tag, Space, message, Segmented, Spin } from 'antd';
import {
  ArrowLeftOutlined,
  CheckOutlined,
  CrownOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';

const { Content } = Layout;
const { Title, Text } = Typography;

export default function SubscriptionPage() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('yearly');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const res = await api.get('/subscription/plans');
      setPlans(res.data.plans);
      const paidPlans = res.data.plans.filter((p: any) => p.id !== 'free' && p.id.includes('yearly'));
      if (paidPlans.length > 0) {
        setSelectedPlan(paidPlans[0].id);
      }
    } catch (error) {
      console.error('加载套餐失败:', error);
    } finally {
      setPageLoading(false);
    }
  };

  // 根据周期过滤套餐
  const filteredPlans = plans.filter(p => p.id !== 'free' && p.id.includes(period));

  // 切换周期时自动选中第一个
  const handlePeriodChange = (val: string) => {
    const newPeriod = val as 'monthly' | 'yearly';
    setPeriod(newPeriod);
    const first = plans.find(p => p.id !== 'free' && p.id.includes(newPeriod));
    if (first) setSelectedPlan(first.id);
  };

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const orderRes = await api.post('/subscription/create-order', { planId: selectedPlan });
      const { order } = orderRes.data;

      await api.post('/subscription/verify', {
        orderId: order.id,
        paymentMethod: 'web',
      });

      message.success('订阅成功！');
      if (user) {
        setUser({ ...user, memberType: selectedPlan });
      }
      router.push('/profile');
    } catch (error: any) {
      message.error(error.response?.data?.error || '订阅失败');
    } finally {
      setLoading(false);
    }
  };

  const currentPlan = plans.find(p => p.id === user?.memberType);
  const isCurrentPlan = user?.memberType === selectedPlan;

  if (pageLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spin size="large" />
      </div>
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
          <Title level={4} style={{ margin: '0 auto' }}>
            <CrownOutlined style={{ marginRight: 8 }} />
            会员订阅
          </Title>
        </div>

        {/* 当前状态 */}
        <Card style={{ marginBottom: 16, background: 'linear-gradient(135deg, #FF8C42, #FFB380)', border: 'none' }}>
          <div style={{ textAlign: 'center', color: 'white' }}>
            <Title level={3} style={{ margin: 0, color: 'white' }}>
              {currentPlan?.name || '免费版'}
            </Title>
            {user?.memberType !== 'free' && user?.memberExpiry && (
              <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                有效期至：{new Date(user.memberExpiry).toLocaleDateString('zh-CN')}
              </Text>
            )}
            {(!user?.memberType || user?.memberType === 'free') && (
              <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                每日3次免费分析
              </Text>
            )}
          </div>
        </Card>

        {/* 月度/年度切换 */}
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <Segmented
            value={period}
            onChange={handlePeriodChange}
            options={[
              { label: '月度', value: 'monthly' },
              { label: '年度', value: 'yearly' },
            ]}
            style={{ marginBottom: 8 }}
          />
          {period === 'yearly' && (
            <div>
              <Tag color="orange">省更多</Tag>
            </div>
          )}
        </div>

        {/* 套餐选择 */}
        <Space direction="vertical" style={{ width: '100%', marginBottom: 16 }}>
          {filteredPlans.map(plan => (
            <Card
              key={plan.id}
              hoverable
              onClick={() => setSelectedPlan(plan.id)}
              style={{
                border: selectedPlan === plan.id ? '2px solid #FF8C42' : '1px solid #f0f0f0',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Text strong style={{ fontSize: 16 }}>{plan.name}</Text>
                  {plan.id.includes('plus') && (
                    <Tag color="gold" style={{ marginLeft: 8 }}>高级版</Tag>
                  )}
                  <div style={{ marginTop: 8 }}>
                    {plan.features.slice(0, 3).map((f: string, i: number) => (
                      <div key={i} style={{ fontSize: 12, color: '#666' }}>
                        <CheckOutlined style={{ color: '#52c41a', marginRight: 4, fontSize: 10 }} />
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Text strong style={{ fontSize: 24, color: '#FF8C42' }}>
                    ¥{plan.price}
                  </Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>/{plan.period}</Text>
                  {plan.id.includes('yearly') && (
                    <div style={{ fontSize: 11, color: '#999' }}>
                      约¥{(plan.price / 12).toFixed(1)}/月
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </Space>

        {/* 功能详情 */}
        {selectedPlan && (
          <Card title="功能详情" style={{ marginBottom: 16 }}>
            {plans.find(p => p.id === selectedPlan)?.features.map((feature: string, index: number) => (
              <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                <CheckOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                <Text>{feature}</Text>
              </div>
            ))}
          </Card>
        )}

        {/* 订阅按钮 */}
        <Button
          type="primary"
          size="large"
          block
          loading={loading}
          onClick={handleSubscribe}
          disabled={isCurrentPlan}
          style={{ height: 52, marginBottom: 16 }}
        >
          {isCurrentPlan ? '当前套餐' : '立即订阅'}
        </Button>

        {/* 订阅说明 */}
        <Card style={{ marginBottom: 16, backgroundColor: '#f6f6f6' }}>
          <Title level={5} style={{ margin: '0 0 8px 0' }}>
            <SafetyOutlined style={{ marginRight: 8 }} />
            订阅说明
          </Title>
          <ul style={{ margin: 0, paddingLeft: 20, color: '#666' }}>
            <li>订阅后立即生效，到期前可续费</li>
            <li>年费套餐按月折算更划算</li>
            <li>支持微信支付、支付宝支付</li>
            <li>如有问题请联系客服</li>
          </ul>
        </Card>
      </Content>
    </Layout>
  );
}
